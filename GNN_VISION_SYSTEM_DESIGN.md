# 🌌 GNN VISION — Tài Liệu Thiết Kế Hệ Thống Đa Người Dùng

> **Mục tiêu tài liệu**: Hướng dẫn AI / Developer thiết kế toàn bộ hệ thống GNN Vision từ database schema, phân quyền, giao diện, đến luồng vận hành. Đọc từ đầu đến cuối trước khi bắt đầu implement bất kỳ module nào.

---

## 📋 MỤC LỤC

1. [Tổng quan hệ thống](#1-tổng-quan-hệ-thống)
2. [Kiến trúc phân quyền User / Admin](#2-kiến-trúc-phân-quyền-user--admin)
3. [Database Schema](#3-database-schema)
4. [Luồng vận hành hệ thống](#4-luồng-vận-hành-hệ-thống)
5. [Giao diện Admin Portal](#5-giao-diện-admin-portal)
6. [Giao diện User Workspace](#6-giao-diện-user-workspace)
7. [API Endpoints mở rộng](#7-api-endpoints-mở-rộng)
8. [Hệ thống tài nguyên & Quota](#8-hệ-thống-tài-nguyên--quota)
9. [Tính năng cộng tác](#9-tính-năng-cộng-tác)
10. [Bảo mật & Audit](#10-bảo-mật--audit)
11. [Deployment Architecture](#11-deployment-architecture)
12. [Checklist triển khai](#12-checklist-triển-khai)

---

## 1. TỔNG QUAN HỆ THỐNG

### 1.1 Định nghĩa hệ thống

GNN Vision mở rộng từ một công cụ đơn lẻ thành **nền tảng SaaS multi-tenant** với hai vai trò chính:

| Vai trò | Mô tả | Ví dụ |
|---------|-------|-------|
| **Super Admin** | Quản trị toàn bộ platform, cấu hình tài nguyên, quản lý tổ chức | CTO, DevOps team |
| **Org Admin** | Quản lý một tổ chức/nhóm, phân quyền thành viên, theo dõi usage | Team Lead, Project Manager |
| **Power User** | Có thể tạo project, chạy training, export kết quả | Senior ML Engineer |
| **Standard User** | Khám phá đồ thị, xem kết quả, không thể chạy training nặng | Analyst, Intern |
| **Viewer** | Chỉ xem kết quả được chia sẻ, không cần đăng nhập | Stakeholder, Client |

### 1.2 Triết lý thiết kế hệ thống

```
[CÁ NHÂN]           [TỔ CHỨC]            [PLATFORM]
   User          →   Organization    →   Super Admin
   Project       →   Workspace       →   Resource Pool
   Dataset       →   Shared Dataset  →   Template Library
   Training Job  →   Job Queue       →   GPU Cluster
   Result        →   Report          →   Analytics
```

**Nguyên tắc cốt lõi**:
- **Tenant Isolation**: Mỗi tổ chức có namespace riêng, dữ liệu không lẫn lộn
- **Resource Fairness**: Quota system ngăn một user chiếm hết tài nguyên GPU
- **Observability**: Mọi hành động đều được log để audit
- **Graceful Degradation**: Hệ thống vẫn cho phép xem kết quả cũ khi GPU bận

---

## 2. KIẾN TRÚC PHÂN QUYỀN USER / ADMIN

### 2.1 Cấu trúc phân cấp

```
PLATFORM LEVEL
└── Super Admin
    ├── Quản lý Organizations
    ├── Cấu hình GPU Resource Pool
    ├── Template Library (dataset mẫu)
    ├── Platform-wide Analytics
    └── Billing & Subscription

ORGANIZATION LEVEL
└── Org Admin
    ├── Mời / xóa thành viên
    ├── Tạo & quản lý Workspaces
    ├── Xem usage toàn Org
    ├── Cấu hình quota cho từng User
    └── Quản lý Shared Datasets

WORKSPACE LEVEL
└── Power User / Standard User
    ├── Tạo & quản lý Projects
    ├── Upload Dataset (theo quota)
    ├── Chạy Training Jobs
    ├── Xem & export kết quả
    └── Chia sẻ với Viewer
```

### 2.2 Bảng quyền chi tiết (Permission Matrix)

| Hành động | Super Admin | Org Admin | Power User | Standard User | Viewer |
|-----------|:-----------:|:---------:|:----------:|:-------------:|:------:|
| Tạo Organization | ✅ | ❌ | ❌ | ❌ | ❌ |
| Xem tất cả Jobs trên platform | ✅ | ❌ | ❌ | ❌ | ❌ |
| Cấu hình GPU pool | ✅ | ❌ | ❌ | ❌ | ❌ |
| Mời thành viên vào Org | ✅ | ✅ | ❌ | ❌ | ❌ |
| Tạo Workspace | ✅ | ✅ | ❌ | ❌ | ❌ |
| Upload Dataset | ✅ | ✅ | ✅ | ❌ | ❌ |
| Tạo Training Job | ✅ | ✅ | ✅ | ❌ | ❌ |
| Xem Training trong Workspace | ✅ | ✅ | ✅ | ✅ | ❌ |
| Export kết quả | ✅ | ✅ | ✅ | ✅ | ❌ |
| Xem shared result link | ✅ | ✅ | ✅ | ✅ | ✅ |
| Xóa Dataset | ✅ | ✅ | Chỉ của mình | ❌ | ❌ |
| Xóa Job của người khác | ✅ | ✅ | ❌ | ❌ | ❌ |
| Xem Audit Log | ✅ | Chỉ Org mình | ❌ | ❌ | ❌ |

### 2.3 Role Definition trong Database

```sql
-- Roles được lưu theo context (platform/org/workspace)
-- Một user có thể có role khác nhau ở mỗi context
user_roles:
  - user_id
  - context_type: 'platform' | 'organization' | 'workspace'
  - context_id
  - role: 'super_admin' | 'org_admin' | 'power_user' | 'standard_user' | 'viewer'
```

---

## 3. DATABASE SCHEMA

> **Lưu ý cho AI**: Đây là PostgreSQL schema. Mỗi bảng có `created_at`, `updated_at` mặc định. Dùng UUID cho primary key. Prefix bảng theo module để dễ quản lý.

### 3.1 Auth & Identity

```sql
-- ============================================================
-- BẢNG: users
-- Lưu thông tin tài khoản. Không lưu password plain text.
-- ============================================================
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255) UNIQUE NOT NULL,
    username        VARCHAR(100) UNIQUE NOT NULL,
    display_name    VARCHAR(200),
    avatar_url      TEXT,
    password_hash   TEXT NOT NULL,          -- bcrypt hash
    is_active       BOOLEAN DEFAULT TRUE,
    is_verified     BOOLEAN DEFAULT FALSE,
    last_login_at   TIMESTAMP,
    login_count     INTEGER DEFAULT 0,
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- BẢNG: user_sessions
-- JWT refresh token management. Access token lưu ở client.
-- ============================================================
CREATE TABLE user_sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    refresh_token   TEXT UNIQUE NOT NULL,   -- hashed
    device_info     JSONB,                  -- {"ua": "...", "ip": "...", "os": "..."}
    expires_at      TIMESTAMP NOT NULL,
    revoked_at      TIMESTAMP,              -- NULL = still valid
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- BẢNG: user_roles
-- Phân quyền theo context. 1 user có thể có nhiều roles.
-- ============================================================
CREATE TABLE user_roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    context_type    VARCHAR(20) NOT NULL    -- 'platform'|'organization'|'workspace'
                    CHECK (context_type IN ('platform','organization','workspace')),
    context_id      UUID,                  -- NULL nếu platform-level
    role            VARCHAR(30) NOT NULL
                    CHECK (role IN ('super_admin','org_admin','power_user',
                                    'standard_user','viewer')),
    granted_by      UUID REFERENCES users(id),
    granted_at      TIMESTAMP DEFAULT NOW(),
    UNIQUE (user_id, context_type, context_id)
);
```

### 3.2 Organization & Workspace

```sql
-- ============================================================
-- BẢNG: organizations
-- Tenant chính. Mỗi org có quota và subscription riêng.
-- ============================================================
CREATE TABLE organizations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(200) NOT NULL,
    slug            VARCHAR(100) UNIQUE NOT NULL,  -- dùng cho URL: /org/acme
    description     TEXT,
    logo_url        TEXT,
    plan            VARCHAR(30) DEFAULT 'free'
                    CHECK (plan IN ('free','starter','pro','enterprise')),
    -- Quota cấu hình bởi Super Admin
    max_users       INTEGER DEFAULT 5,
    max_workspaces  INTEGER DEFAULT 3,
    max_datasets    INTEGER DEFAULT 10,
    max_storage_gb  FLOAT DEFAULT 5.0,
    max_gpu_hours   FLOAT DEFAULT 10.0,     -- per month
    -- Usage tracking
    used_storage_gb FLOAT DEFAULT 0.0,
    used_gpu_hours  FLOAT DEFAULT 0.0,
    is_active       BOOLEAN DEFAULT TRUE,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- BẢNG: workspaces
-- Không gian làm việc trong Org. Như "project folder".
-- ============================================================
CREATE TABLE workspaces (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id          UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name            VARCHAR(200) NOT NULL,
    description     TEXT,
    color           VARCHAR(7),             -- hex color để phân biệt visual
    icon            VARCHAR(50),            -- emoji hoặc icon name
    is_archived     BOOLEAN DEFAULT FALSE,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW(),
    UNIQUE (org_id, name)
);

-- ============================================================
-- BẢNG: workspace_members
-- Ai có quyền vào workspace, role của họ trong đó.
-- ============================================================
CREATE TABLE workspace_members (
    workspace_id    UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    role            VARCHAR(30) NOT NULL DEFAULT 'standard_user',
    joined_at       TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (workspace_id, user_id)
);
```

### 3.3 Dataset Management

```sql
-- ============================================================
-- BẢNG: datasets
-- Metadata của dataset. File thực tế lưu ở MinIO/S3.
-- ============================================================
CREATE TABLE datasets (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    name            VARCHAR(200) NOT NULL,
    description     TEXT,
    -- File info
    file_path       TEXT NOT NULL,          -- S3/MinIO key
    file_format     VARCHAR(20)             -- 'csv'|'json'|'graphml'|'neo4j'|'template'
                    CHECK (file_format IN ('csv','json','graphml','neo4j','template')),
    file_size_bytes BIGINT,
    -- Graph statistics (tính sau khi upload xong)
    num_nodes       INTEGER,
    num_edges       INTEGER,
    num_node_types  INTEGER DEFAULT 1,      -- >1 = heterogeneous
    num_edge_types  INTEGER DEFAULT 1,
    avg_degree      FLOAT,
    is_directed     BOOLEAN DEFAULT FALSE,
    has_node_features   BOOLEAN DEFAULT FALSE,
    has_edge_features   BOOLEAN DEFAULT FALSE,
    node_feature_dim    INTEGER,
    -- Metadata
    graph_type      VARCHAR(30),            -- auto-detected: 'homogeneous'|'heterogeneous'|'temporal'
    recommended_models  TEXT[],             -- ['gcn','gat'] - AI gợi ý dựa trên graph_type
    sample_layout   JSONB,                  -- tọa độ 3D của 500 nodes mẫu để preview nhanh
    is_public       BOOLEAN DEFAULT FALSE,  -- public = toàn platform thấy (template)
    is_template     BOOLEAN DEFAULT FALSE,
    uploaded_by     UUID REFERENCES users(id),
    status          VARCHAR(20) DEFAULT 'processing'
                    CHECK (status IN ('processing','ready','error')),
    error_message   TEXT,
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- BẢNG: dataset_tags
-- Gắn tag để tìm kiếm dataset dễ hơn.
-- ============================================================
CREATE TABLE dataset_tags (
    dataset_id      UUID REFERENCES datasets(id) ON DELETE CASCADE,
    tag             VARCHAR(50) NOT NULL,
    PRIMARY KEY (dataset_id, tag)
);

-- ============================================================
-- BẢNG: dataset_access_log
-- Tracking ai xem/dùng dataset nào, cho analytics.
-- ============================================================
CREATE TABLE dataset_access_log (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id      UUID REFERENCES datasets(id) ON DELETE CASCADE,
    user_id         UUID REFERENCES users(id),
    action          VARCHAR(20)             -- 'view'|'download'|'use_in_job'
                    CHECK (action IN ('view','download','use_in_job')),
    accessed_at     TIMESTAMP DEFAULT NOW()
);
```

### 3.4 Training Jobs

```sql
-- ============================================================
-- BẢNG: training_jobs
-- Một lần chạy GNN training. Trung tâm của hệ thống.
-- ============================================================
CREATE TABLE training_jobs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    dataset_id      UUID REFERENCES datasets(id),
    created_by      UUID REFERENCES users(id),
    -- Cấu hình
    job_name        VARCHAR(200) NOT NULL,
    model_type      VARCHAR(30) NOT NULL    -- 'gcn'|'gat'|'graphsage'|'gin'|'mpnn'|'han'
                    CHECK (model_type IN ('gcn','gat','graphsage','gin','mpnn','han')),
    task_type       VARCHAR(30) NOT NULL    -- 'node_cls'|'link_pred'|'graph_cls'|'community'|'temporal'|'heterogeneous'
                    CHECK (task_type IN ('node_cls','link_pred','graph_cls',
                                        'community','temporal','heterogeneous')),
    hyperparams     JSONB NOT NULL,
    /*
    hyperparams example:
    {
      "learning_rate": 0.001,
      "epochs": 200,
      "hidden_dim": 64,
      "num_layers": 3,
      "dropout": 0.5,
      "optimizer": "adam",
      "scheduler": "cosine",
      "early_stopping_patience": 20,
      "batch_size": 32
    }
    */
    -- Runtime
    status          VARCHAR(20) DEFAULT 'queued'
                    CHECK (status IN ('queued','running','paused','completed',
                                      'failed','cancelled','timeout')),
    priority        INTEGER DEFAULT 5,      -- 1=highest, 10=lowest
    gpu_assigned    VARCHAR(50),            -- GPU ID được assign
    worker_id       VARCHAR(100),           -- Celery worker ID
    -- Timing
    queued_at       TIMESTAMP DEFAULT NOW(),
    started_at      TIMESTAMP,
    paused_at       TIMESTAMP,
    completed_at    TIMESTAMP,
    estimated_eta   TIMESTAMP,              -- cập nhật mỗi epoch
    -- Progress
    current_epoch   INTEGER DEFAULT 0,
    total_epochs    INTEGER,
    -- Resource usage
    gpu_seconds_used    FLOAT DEFAULT 0,
    peak_memory_mb      INTEGER,
    -- Error handling
    error_message   TEXT,
    retry_count     INTEGER DEFAULT 0,
    max_retries     INTEGER DEFAULT 2,
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- BẢNG: job_epoch_logs
-- Lưu metrics từng epoch. WebSocket stream từ đây.
-- Quan trọng: insert nhanh, đọc nhiều → dùng time-series pattern
-- ============================================================
CREATE TABLE job_epoch_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id          UUID REFERENCES training_jobs(id) ON DELETE CASCADE,
    epoch           INTEGER NOT NULL,
    -- Core metrics
    train_loss      FLOAT,
    val_loss        FLOAT,
    train_acc       FLOAT,
    val_acc         FLOAT,
    -- Advanced metrics
    train_f1        FLOAT,
    val_f1          FLOAT,
    train_auc       FLOAT,
    val_auc         FLOAT,
    -- Training dynamics
    gradient_norm   FLOAT,
    learning_rate   FLOAT,
    -- Embedding snapshot (chỉ lưu mỗi 10 epoch để tiết kiệm)
    embedding_snapshot  JSONB,              -- sampled 200 nodes: [{id, x, y, z, label}]
    attention_snapshot  JSONB,              -- top-100 attention weights cho GAT/HAN
    -- Timing
    epoch_duration_ms   INTEGER,
    logged_at       TIMESTAMP DEFAULT NOW(),
    UNIQUE (job_id, epoch)
);
CREATE INDEX idx_epoch_logs_job ON job_epoch_logs(job_id, epoch DESC);

-- ============================================================
-- BẢNG: job_results
-- Kết quả cuối cùng sau khi training xong.
-- ============================================================
CREATE TABLE job_results (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id          UUID REFERENCES training_jobs(id) ON DELETE CASCADE UNIQUE,
    -- Final metrics
    final_metrics   JSONB NOT NULL,
    /*
    final_metrics example:
    {
      "accuracy": 0.923,
      "f1_macro": 0.918,
      "f1_weighted": 0.921,
      "auc_roc": 0.971,
      "precision": 0.925,
      "recall": 0.912,
      "confusion_matrix": [[...], [...]]
    }
    */
    -- Embeddings
    umap_coordinates    JSONB,              -- [{node_id, x, y, label, community}]
    tsne_coordinates    JSONB,
    -- Predictions
    node_predictions    JSONB,              -- [{node_id, pred_label, pred_prob, true_label}]
    link_predictions    JSONB,              -- [{src, dst, score, is_positive}]
    -- Model artifacts
    model_checkpoint_path   TEXT,           -- S3 key
    model_size_mb           FLOAT,
    -- Explainability (computed on demand, stored when done)
    explainer_computed  BOOLEAN DEFAULT FALSE,
    -- Sharing
    share_token     VARCHAR(100) UNIQUE,    -- random token cho public link
    share_expires_at    TIMESTAMP,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- BẢNG: job_explanations
-- GNNExplainer results. Mỗi node/graph được giải thích riêng.
-- ============================================================
CREATE TABLE job_explanations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id          UUID REFERENCES training_jobs(id) ON DELETE CASCADE,
    target_id       VARCHAR(200) NOT NULL,  -- node_id hoặc graph_id
    target_type     VARCHAR(10) NOT NULL    -- 'node'|'graph'
                    CHECK (target_type IN ('node','graph')),
    -- Explanation data
    important_subgraph  JSONB,              -- {nodes: [...], edges: [...], scores: {...}}
    feature_importance  JSONB,              -- [{feature_name, importance_score}]
    explanation_text    TEXT,               -- AI-generated natural language explanation
    confidence_score    FLOAT,
    created_at      TIMESTAMP DEFAULT NOW(),
    UNIQUE (job_id, target_id, target_type)
);
```

### 3.5 Notifications & Activity

```sql
-- ============================================================
-- BẢNG: notifications
-- Thông báo real-time cho user. Kết hợp với WebSocket/SSE.
-- ============================================================
CREATE TABLE notifications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    type            VARCHAR(50) NOT NULL,
    /*
    types:
    - job_completed: Training xong
    - job_failed: Training lỗi
    - job_overfit_warning: Phát hiện overfitting
    - quota_warning: Sắp hết quota (80%)
    - quota_exceeded: Hết quota
    - invited_to_workspace: Được mời vào workspace
    - shared_result: Ai đó chia sẻ kết quả với mình
    - system_maintenance: Thông báo hệ thống
    */
    title           VARCHAR(200) NOT NULL,
    message         TEXT,
    payload         JSONB,                  -- {job_id, workspace_id, ...} tuỳ type
    is_read         BOOLEAN DEFAULT FALSE,
    action_url      TEXT,                   -- URL để redirect khi click
    created_at      TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);

-- ============================================================
-- BẢNG: audit_logs
-- Ghi lại mọi hành động quan trọng. Không được xóa.
-- Dành cho compliance, debugging, security.
-- ============================================================
CREATE TABLE audit_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id),
    org_id          UUID REFERENCES organizations(id),
    action          VARCHAR(100) NOT NULL,
    /*
    action examples:
    - auth.login, auth.logout, auth.failed_login
    - dataset.upload, dataset.delete
    - job.create, job.start, job.pause, job.stop, job.delete
    - workspace.create, workspace.member_add, workspace.member_remove
    - org.plan_change, org.quota_change
    - result.export, result.share
    */
    resource_type   VARCHAR(50),            -- 'dataset'|'job'|'workspace'|'org'
    resource_id     UUID,
    details         JSONB,                  -- context thêm
    ip_address      INET,
    user_agent      TEXT,
    status          VARCHAR(10) DEFAULT 'success'
                    CHECK (status IN ('success','failed','blocked')),
    created_at      TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_audit_org ON audit_logs(org_id, created_at DESC);
CREATE INDEX idx_audit_user ON audit_logs(user_id, created_at DESC);
```

### 3.6 Comments & Collaboration

```sql
-- ============================================================
-- BẢNG: job_comments
-- Comment thread trên training job / result.
-- ============================================================
CREATE TABLE job_comments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id          UUID REFERENCES training_jobs(id) ON DELETE CASCADE,
    user_id         UUID REFERENCES users(id),
    parent_id       UUID REFERENCES job_comments(id),   -- NULL = top-level
    content         TEXT NOT NULL,
    -- Annotation: gắn comment vào node/epoch cụ thể
    annotation_type VARCHAR(20),            -- 'node'|'epoch'|'general'
    annotation_id   VARCHAR(200),           -- node_id hoặc epoch number
    is_deleted      BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- BẢNG: saved_views
-- Lưu "góc nhìn" 3D của đồ thị để share với đồng nghiệp.
-- ============================================================
CREATE TABLE saved_views (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id          UUID REFERENCES training_jobs(id) ON DELETE CASCADE,
    user_id         UUID REFERENCES users(id),
    name            VARCHAR(200) NOT NULL,
    camera_state    JSONB NOT NULL,         -- {position, target, zoom, rotation}
    filter_state    JSONB,                  -- {highlighted_nodes, active_filters}
    epoch_snapshot  INTEGER,               -- tại epoch nào
    is_public       BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT NOW()
);
```

### 3.7 Redis Keys (Cache & Queue)

```
# Format: PREFIX:KEY → VALUE (TTL)

# Auth cache
auth:access_token:{token_hash}        → {user_id, roles}           TTL: 15m
auth:refresh_blacklist:{token_hash}   → 1                           TTL: 7d

# Training job queue
queue:jobs:pending                    → List of job_ids (sorted set by priority)
queue:jobs:running                    → Set of job_ids
worker:job:{job_id}:lock              → worker_id                   TTL: 30s (heartbeat)

# Real-time training metrics (ring buffer, last 5 epochs)
training:{job_id}:latest_metrics      → JSON metrics                TTL: 1h
training:{job_id}:graph_snapshot      → JSON node positions         TTL: 10m

# Rate limiting
ratelimit:user:{user_id}:{action}     → count                       TTL: 1h
ratelimit:ip:{ip}:login               → count                       TTL: 15m

# Notification queue
notif:user:{user_id}:unread_count     → integer                     TTL: none (permanent until cleared)

# Dataset processing
dataset:{dataset_id}:processing_progress → {stage, percent}        TTL: 1h

# Graph layout cache (computationally expensive)
layout:{dataset_id}:{algorithm}       → JSON node coordinates       TTL: 24h
```

---

## 4. LUỒNG VẬN HÀNH HỆ THỐNG

### 4.1 Luồng đăng ký & onboarding

```
[User điền form đăng ký]
        │
        ▼
[Validate email format + check unique]
        │
        ▼
[Hash password → INSERT users]
        │
        ▼
[Gửi email xác minh (async via queue)]
        │
        ▼
[User click link xác minh]
        │
        ├── Nếu token hợp lệ → is_verified = TRUE → redirect /onboarding
        └── Nếu token hết hạn → trang "resend verification"

[ONBOARDING FLOW - 3 bước]
Step 1: "Bạn là ai?" → Chọn role mục đích (Researcher / Student / Engineer)
Step 2: "Tạo hoặc tham gia Org?"
        ├── Tạo Org mới → nhập tên Org → tạo Org → tạo Workspace mặc định
        └── Nhập mã mời (invite code) → join Org có sẵn
Step 3: "Chạy thử nhanh?" → Demo với dataset template sẵn có
        └── Guided tour qua Dashboard
```

### 4.2 Luồng upload & xử lý dataset

```
[User drag & drop file hoặc kết nối Neo4j]
        │
        ▼
[Frontend: validate file type + size trước khi upload]
        │ ← Nếu > limit: báo lỗi ngay, không upload
        ▼
[POST /api/datasets/upload]
        │
        ├── [Kiểm tra quota storage của Org]
        │   └── Nếu vượt → trả lỗi 429 với message rõ ràng
        ▼
[Upload file lên MinIO/S3 → trả về file_path]
        │
        ▼
[INSERT datasets với status='processing']
        │
        ▼
[Push task vào Celery queue: process_dataset(dataset_id)]
        │
        ▼
[Worker xử lý async:]
    ├── Parse graph structure
    ├── Tính statistics (num_nodes, num_edges, avg_degree...)
    ├── Phát hiện graph_type (homogeneous/heterogeneous/temporal)
    ├── AI recommend models phù hợp
    ├── Tính layout 3D cho 500 nodes mẫu (force-directed)
    └── UPDATE datasets SET status='ready', statistics=...
        │
        ▼
[WebSocket/SSE push về frontend: "Dataset ready!"]
        │
        ▼
[Frontend hiển thị preview đồ thị 3D ngay lập tức]
```

### 4.3 Luồng training job

```
[User cấu hình model + hyperparams → nhấn START]
        │
        ▼
[POST /api/training/start]
        │
        ├── [Auth check: có quyền tạo job trong workspace này?]
        ├── [Quota check: user còn GPU hours không?]
        └── [Validate hyperparams theo schema của model]
        │
        ▼
[INSERT training_jobs với status='queued']
[Push job_id vào Redis queue với priority]
        │
        ▼
[Scheduler kiểm tra GPU availability]
        │
        ├── Có GPU rảnh → Assign GPU → status='running' → START
        └── Không có GPU → Giữ trong queue → Thông báo ETA cho user
        │
        ▼
[Worker chạy training loop]
        │
        ▼ (mỗi epoch)
    [Tính metrics]
        │
        ├── [INSERT job_epoch_logs]
        ├── [UPDATE Redis cache: training:{job_id}:latest_metrics]
        ├── [Broadcast qua WebSocket: /ws/training/{job_id}]
        │
        ├── [Kiểm tra early stopping]
        │   └── Trigger → gửi notification "Early stopping at epoch X"
        │
        ├── [Kiểm tra overfitting (val_loss > train_loss * threshold)]
        │   └── Trigger → gửi notification + visual warning
        │
        └── [Kiểm tra quota còn lại]
            └── Hết quota → auto-stop + notification
        │
        ▼ (khi hoàn thành)
[Tính final metrics]
[Tính UMAP/t-SNE embeddings]
[Lưu model checkpoint lên S3]
[INSERT job_results]
[UPDATE training_jobs SET status='completed']
[Gửi notification: "Training completed!"]
[Cập nhật org used_gpu_hours]
```

### 4.4 Luồng chia sẻ kết quả (Share Flow)

```
[User nhấn "Share Result"]
        │
        ▼
[Chọn chế độ chia sẻ:]
    ├── "Internal" → Chia sẻ với workspace members → họ thấy trong dashboard
    ├── "Link" → Generate share_token → link dạng /share/{token}
    │            ├── Có thể đặt password
    │            ├── Có thể đặt expiry date
    │            └── Viewer truy cập không cần đăng nhập
    └── "Export" → Download PDF report / JSON data / model weights

[Viewer truy cập /share/{token}]
        │
        ├── Kiểm tra token hợp lệ + chưa hết hạn
        ├── Kiểm tra password nếu có
        └── Render kết quả dạng read-only (không có controls training)
```

---

## 5. GIAO DIỆN ADMIN PORTAL

> **Triết lý Admin UI**: Tập trung vào thông tin, không cần hiệu ứng vũ trụ. Dùng cùng color palette nhưng thiên về data table, chart, form hơn là 3D visualization.

### 5.1 Cấu trúc Admin Portal (Route: `/admin`)

```
/admin
├── /dashboard          → Tổng quan platform
├── /organizations
│   ├── /               → Danh sách tất cả Org
│   ├── /new            → Tạo Org mới
│   └── /:orgId
│       ├── /overview   → Thông tin Org
│       ├── /members    → Quản lý thành viên
│       ├── /workspaces → Workspaces trong Org
│       ├── /usage      → Biểu đồ usage
│       └── /settings   → Cấu hình quota, plan
├── /users
│   ├── /               → Danh sách toàn bộ user
│   └── /:userId        → Chi tiết user + activity
├── /jobs
│   ├── /               → Job queue monitor (all orgs)
│   └── /:jobId         → Chi tiết job
├── /resources
│   ├── /gpu-pool       → Cấu hình GPU pool
│   └── /storage        → Storage usage
├── /templates
│   └── /               → Dataset template library
└── /audit-logs         → Audit log viewer
```

### 5.2 Layout Admin Dashboard

```
+------------------------------------------------------------------+
| TOPBAR                                                           |
| [🌌 GNN Vision Admin]         [🔔 5] [⚙] [👤 Super Admin ▼]    |
+----------------+-------------------------------------------------+
| LEFT SIDEBAR   | MAIN CONTENT AREA                               |
| (240px fixed)  |                                                 |
|                | [BREADCRUMB: Admin / Dashboard]                 |
| 📊 Dashboard   |                                                 |
| 🏢 Orgs        | ╔═══════════╗ ╔═══════════╗ ╔═══════════╗     |
| 👥 Users       | ║ 24 Orgs   ║ ║ 187 Users ║ ║ 12 Running║     |
| ⚙️  Jobs        | ║ ↑3 today  ║ ║ ↑8 today  ║ ║   Jobs    ║     |
| 🖥️  Resources   | ╚═══════════╝ ╚═══════════╝ ╚═══════════╝     |
| 📦 Templates   |                                                 |
| 📋 Audit Logs  | [GPU Usage Timeline — last 7 days]              |
|                | ████████████████░░░░ 76% utilized               |
| ─────────────  |                                                 |
| [System Status]| [Top Active Orgs]  [Recent Registrations]       |
| ● API: OK      | 1. Acme Corp  42h  User list scrollable...      |
| ● GPU: 76%     | 2. Beta Lab   31h                               |
| ● DB: OK       | 3. Gamma Inc  28h                               |
| ● Queue: 3     |                                                 |
+----------------+-------------------------------------------------+
```

### 5.3 Trang Quản lý Organization

```
+------------------------------------------------------------------+
| [← Back]  Acme Corporation  [Plan: PRO] [Active ●]              |
|                                                                  |
| TABS: [Overview] [Members] [Workspaces] [Usage] [Settings]       |
+------------------------------------------------------------------+
| TAB: SETTINGS — Quota Configuration                              |
|                                                                  |
| Storage Quota                                                    |
| Used: 18.3 GB / 50 GB  [████████░░░░░░░] 36%                   |
| New limit: [____50____] GB  [💾 Save]                           |
|                                                                  |
| GPU Hours/Month                                                  |
| Used: 34.2h / 100h    [████░░░░░░░░░░░] 34%                    |
| New limit: [___100____] h   [💾 Save]                           |
|                                                                  |
| Max Users:       [___20___]                                      |
| Max Workspaces:  [___10___]                                      |
| Max Datasets:    [___50___]                                      |
|                                                                  |
| Plan:  ○ Free  ○ Starter  ● Pro  ○ Enterprise                   |
|                                                                  |
| [⚠️  Suspend Org]    [🗑️ Delete Org (requires confirmation)]      |
+------------------------------------------------------------------+
```

### 5.4 Job Queue Monitor (Admin View)

```
+------------------------------------------------------------------+
| JOB QUEUE MONITOR                    [🔄 Auto-refresh: ON]      |
|                                                                  |
| RUNNING (3)  QUEUED (8)  COMPLETED TODAY (47)  FAILED (2)       |
|                                                                  |
| ┌─────────┬──────────┬───────┬───────┬────────┬──────────────┐  |
| │ Job ID  │ Org      │ Model │ Epoch │  GPU   │ Actions      │  |
| ├─────────┼──────────┼───────┼───────┼────────┼──────────────┤  |
| │ abc123  │ Acme     │ GCN   │ 45/200│ GPU-01 │[View][Kill]  │  |
| │ def456  │ Beta Lab │ GAT   │ 12/100│ GPU-02 │[View][Kill]  │  |
| │ ghi789  │ Gamma    │ HAN   │ 89/150│ GPU-03 │[View][Kill]  │  |
| └─────────┴──────────┴───────┴───────┴────────┴──────────────┘  |
|                                                                  |
| QUEUE (sorted by priority):                                      |
| [jkl012 | Acme | GraphSAGE | Priority:3 | Queued 4m ago]        |
| [mno345 | Beta | GIN       | Priority:5 | Queued 12m ago]       |
| ...                                                              |
+------------------------------------------------------------------+
```

---

## 6. GIAO DIỆN USER WORKSPACE

### 6.1 Cấu trúc routes User

```
/app
├── /                   → Redirect về /app/dashboard
├── /dashboard          → Tổng quan cá nhân
├── /workspace/:id
│   ├── /overview       → Workspace home
│   ├── /datasets       → Dataset manager
│   ├── /jobs           → Job list
│   └── /members        → Thành viên workspace
├── /job/:id
│   ├── /config         → Cấu hình trước khi chạy
│   ├── /training       → Màn hình training (đã có)
│   └── /results        → Kết quả
├── /settings
│   ├── /profile        → Thông tin cá nhân
│   ├── /notifications  → Cài đặt thông báo
│   └── /api-keys       → API key management
└── /share/:token       → Public result viewer (không cần login)
```

### 6.2 User Dashboard — "Mission Control"

```
+------------------------------------------------------------------+
| TOPBAR: [🌌] [My Workspace ▼]  [+ New Job]  [🔔3] [⚙] [👤]    |
+------------------------------------------------------------------+
| HERO SECTION                                                     |
|  Chào buổi sáng, Minh 👋                                        |
|  Bạn có 2 job đang chạy và 1 job vừa hoàn thành.               |
|                                                                  |
| ╔══════════╗  ╔══════════╗  ╔══════════╗  ╔══════════╗         |
| ║ 3 Active ║  ║ 12 Done  ║  ║ 8 Datasets║  ║ 82% Acc  ║        |
| ║   Jobs   ║  ║  This Mo ║  ║           ║  ║ Best Job ║        |
| ╚══════════╝  ╚══════════╝  ╚══════════╝  ╚══════════╝         |
|                                                                  |
| MY RECENT JOBS                           [View all →]           |
| ┌──────────────────────────────────────────────────────────┐    |
| │ fraud_detection_v3  GCN  Node Cls  ████████░░ 78%  ▶     │    |
| │ social_community    GAT  Community ██████████ Done ✅    │    |
| │ drug_interaction    HAN  Link Pred ██░░░░░░░░ Queued     │    |
| └──────────────────────────────────────────────────────────┘    |
|                                                                  |
| QUICK ACCESS DATASETS          WORKSPACE ACTIVITY (last 7 days) |
| [fraud_net.csv] [social_2k.json]  Biểu đồ activity đơn giản    |
| [drug_graph.graphml] [+ Upload]                                  |
+------------------------------------------------------------------+
```

### 6.3 Trang Dataset Manager

```
+------------------------------------------------------------------+
| DATASETS IN: Fraud Detection Workspace           [+ Upload]      |
|                                                                  |
| 🔍 [Search datasets...]  [Filter: All Types ▼] [Sort: Recent ▼]  |
|                                                                  |
| ┌─────────────────────────────────────────────────────────────┐  |
| │ 🟢 fraud_network_q4.csv                              ●──○   │  |
| │    50,341 nodes · 2,180,432 edges · Homogeneous            │  |
| │    Recommended: GCN, GraphSAGE                              │  |
| │    Uploaded 2h ago by you · 124 MB                         │  |
| │    [👁 Preview] [🚀 Train] [🔗 Share] [🗑 Delete]           │  |
| └─────────────────────────────────────────────────────────────┘  |
|                                                                  |
| ┌─────────────────────────────────────────────────────────────┐  |
| │ 🔄 social_network_large.json                [Processing...] │  |
| │    Đang phân tích cấu trúc đồ thị...  ████████░░ 82%       │  |
| └─────────────────────────────────────────────────────────────┘  |
|                                                                  |
| TEMPLATE LIBRARY                                                 |
| [🏦 Fraud Network] [👥 Social Graph] [🧬 Protein] [🏙️ Citation] │
+------------------------------------------------------------------+
```

### 6.4 Màn hình cấu hình Job (Pre-training)

```
+------------------------------------------------------------------+
| NEW TRAINING JOB                                                 |
|                                                                  |
| STEP 1: DATASET         STEP 2: MODEL         STEP 3: CONFIG    |
| [✅ Selected]           [Selecting...]        [Pending]         |
|                                                                  |
| ─────────────────────────────────────────────────────────────── |
| STEP 2: CHỌN MÔ HÌNH                                            |
|                                                                  |
| ┌──────────┐ ┌──────────┐ ┌──────────┐                         |
| │   GCN    │ │   GAT    │ │GraphSAGE │                         |
| │ ⭐ Best  │ │ Attention│ │ Inductive│                         |
| │  for your│ │  weights │ │ learning │                         |
| │  dataset │ │          │ │          │                         |
| │ [Select] │ │ [Select] │ │ [Select] │                         |
| └──────────┘ └──────────┘ └──────────┘                         |
|                                                                  |
| [ℹ️  Tại sao GCN được recommend?]                                |
| → Dataset của bạn là homogeneous graph với node features.       |
|   GCN hoạt động tốt nhất trong trường hợp này.                 |
|                                                                  |
| SO SÁNH (tối đa 3 model)                                        |
| [+ Thêm model để so sánh song song]                             |
+------------------------------------------------------------------+
```

### 6.5 Trang Kết quả (Post-training)

```
+------------------------------------------------------------------+
| ✅ fraud_detection_gcn_v3  ·  Hoàn thành lúc 14:32              |
| [📤 Export] [🔗 Share] [💬 Comment (3)] [🔁 Retrain with changes]|
+--────────────────────────────────────────────────────────────── +
|                                                                  |
| FINAL METRICS                                                    |
| ╔══════╗ ╔══════╗ ╔══════╗ ╔══════╗                            |
| ║ 92.3%║ ║ 0.918║ ║ 0.971║ ║ 0.925║                            |
| ║ Acc  ║ ║ F1   ║ ║ AUC  ║ ║ Prec ║                            |
| ╚══════╝ ╚══════╝ ╚══════╝ ╚══════╝                            |
|                                                                  |
| TABS: [📊 Overview] [🌌 Graph View] [📐 Embeddings] [🔍 Explain]  |
|                                                                  |
| TAB: GRAPH VIEW                                                  |
| [Đồ thị 3D với node màu theo predicted class]                   |
| Filter: [All ▼]  Highlight: [Misclassified]  Epoch: [200/200]  |
|                                                                  |
| CASE EXPLORER                                                    |
| Click vào node để xem: Prediction, Confidence, Subgraph explain  |
|                                                                  |
| NODE #4521 — ⚠️  FRAUD (confidence: 94.2%)                      |
| "Tài khoản bị đánh dấu do kết nối với 3 tài khoản đã bị        |
|  khoá và có 47 giao dịch vòng trong vòng 2 giờ"                |
| [Xem subgraph giải thích →]                                     |
+------------------------------------------------------------------+
```

---

## 7. API ENDPOINTS MỞ RỘNG

### 7.1 Auth & User Management

```http
# AUTH
POST   /api/auth/register
POST   /api/auth/login               → { access_token, refresh_token, user }
POST   /api/auth/refresh             → { access_token }
POST   /api/auth/logout
POST   /api/auth/verify-email        Body: { token }
POST   /api/auth/forgot-password     Body: { email }
POST   /api/auth/reset-password      Body: { token, new_password }
GET    /api/auth/me                  → { user, orgs, roles }

# USER
GET    /api/users/me/notifications   → { notifications[], unread_count }
PATCH  /api/users/me/notifications/:id/read
PATCH  /api/users/me                 → update profile
GET    /api/users/me/activity        → recent jobs, datasets
GET    /api/users/me/api-keys
POST   /api/users/me/api-keys        → generate new key
DELETE /api/users/me/api-keys/:id
```

### 7.2 Organization & Workspace

```http
# ORGANIZATION
GET    /api/orgs                                 → user's orgs
POST   /api/orgs                                 → create (admin only)
GET    /api/orgs/:orgId
PATCH  /api/orgs/:orgId
GET    /api/orgs/:orgId/members
POST   /api/orgs/:orgId/members/invite           Body: { email, role }
DELETE /api/orgs/:orgId/members/:userId
PATCH  /api/orgs/:orgId/members/:userId/role     Body: { role }
GET    /api/orgs/:orgId/usage                    → storage, gpu hours stats
GET    /api/orgs/:orgId/invite-link              → generate invite code

# WORKSPACE
GET    /api/orgs/:orgId/workspaces
POST   /api/orgs/:orgId/workspaces
GET    /api/workspaces/:wsId
PATCH  /api/workspaces/:wsId
DELETE /api/workspaces/:wsId
GET    /api/workspaces/:wsId/members
POST   /api/workspaces/:wsId/members             Body: { user_id, role }
```

### 7.3 Dataset

```http
POST   /api/datasets/upload                      multipart/form-data
POST   /api/datasets/connect-neo4j               Body: { uri, username, password, database }
GET    /api/datasets?workspace_id=&page=&search=
GET    /api/datasets/:id
GET    /api/datasets/:id/preview                 → { layout_3d, sample_nodes, stats }
GET    /api/datasets/:id/stats                   → full statistics
DELETE /api/datasets/:id
PATCH  /api/datasets/:id                         → update name, description, tags
GET    /api/datasets/templates                   → platform-wide templates
POST   /api/datasets/:id/recommend-model         → AI recommendation
WS     /ws/datasets/:id/processing              → real-time processing progress
```

### 7.4 Training

```http
POST   /api/jobs                                 → create + queue job
GET    /api/jobs?workspace_id=&status=&page=
GET    /api/jobs/:id
PATCH  /api/jobs/:id/pause
PATCH  /api/jobs/:id/resume
DELETE /api/jobs/:id                             → stop + delete
POST   /api/jobs/:id/clone                       → copy config, create new job
GET    /api/jobs/:id/logs?from_epoch=&to_epoch=  → epoch metrics
GET    /api/jobs/:id/results
POST   /api/jobs/:id/explain                     Body: { target_id, target_type }
GET    /api/jobs/:id/explain/:targetId
POST   /api/jobs/:id/share                       Body: { expiry_hours, password? }
GET    /api/jobs/:id/comments
POST   /api/jobs/:id/comments
DELETE /api/jobs/:id/comments/:commentId
POST   /api/jobs/:id/saved-views
GET    /api/jobs/:id/saved-views
WS     /ws/jobs/:id/training                    → real-time epoch stream

# Public share (no auth)
GET    /api/share/:token                         → job result (read-only)

# Comparison
POST   /api/compare                              Body: { job_ids: [] }
GET    /api/compare/:sessionId

# ADMIN endpoints
GET    /api/admin/jobs                           → all jobs across platform
PATCH  /api/admin/jobs/:id/priority
DELETE /api/admin/jobs/:id                       → force kill
GET    /api/admin/gpu-pool
PATCH  /api/admin/gpu-pool
GET    /api/admin/audit-logs
GET    /api/admin/orgs
POST   /api/admin/orgs
PATCH  /api/admin/orgs/:id/quota
PATCH  /api/admin/orgs/:id/plan
GET    /api/admin/stats/platform                 → aggregate metrics
```

### 7.5 WebSocket Message Formats

```jsonc
// Server → Client: Training progress
// Channel: /ws/jobs/{job_id}/training
{
  "type": "epoch_update",
  "epoch": 42,
  "total_epochs": 200,
  "train_loss": 0.342,
  "val_loss": 0.389,
  "train_acc": 0.873,
  "val_acc": 0.851,
  "gradient_norm": 0.024,
  "learning_rate": 0.0008,
  "epoch_duration_ms": 1240,
  "eta_seconds": 960,
  "node_embeddings": [
    { "id": "n1", "x": 0.4, "y": -0.2, "z": 0.8, "label": 0, "community": "A" }
    // ... sampled 200 nodes
  ],
  "attention_weights": [
    { "src": "n1", "dst": "n2", "weight": 0.73 }
    // ... top 100 edges by attention
  ],
  "warnings": []                    // ["overfitting_detected"] | []
}

// Server → Client: Job status change
{
  "type": "status_change",
  "job_id": "abc123",
  "old_status": "running",
  "new_status": "completed",
  "message": "Training completed successfully"
}

// Server → Client: Warning
{
  "type": "warning",
  "warning_type": "overfitting",    // "overfitting" | "quota_low" | "loss_spike"
  "message": "Val loss diverging from train loss",
  "epoch": 42,
  "data": { "train_loss": 0.21, "val_loss": 0.89 }
}

// Server → Client: Notification
// Channel: /ws/notifications/{user_id}
{
  "type": "notification",
  "notification_id": "uuid",
  "notif_type": "job_completed",
  "title": "Training Complete",
  "message": "fraud_detection_v3 đạt 92.3% accuracy",
  "action_url": "/app/job/abc123/results",
  "created_at": "2026-04-15T14:32:00Z"
}
```

---

## 8. HỆ THỐNG TÀI NGUYÊN & QUOTA

### 8.1 Quota Tiers

| Tier | Storage | GPU Hours/Mo | Max Jobs đồng thời | Max Nodes/Dataset |
|------|---------|--------------|-------------------|-------------------|
| Free | 1 GB | 2h | 1 | 5,000 |
| Starter | 10 GB | 20h | 2 | 50,000 |
| Pro | 50 GB | 100h | 5 | 500,000 |
| Enterprise | Không giới hạn | Negotiated | 20 | Không giới hạn |

### 8.2 Quota Enforcement Logic

```python
# Pseudo-code: Kiểm tra trước khi start job

def check_quota_before_job(org_id, estimated_gpu_hours):
    org = get_org(org_id)
    
    # 1. Check concurrent jobs
    running = count_running_jobs(org_id)
    if running >= org.max_concurrent_jobs:
        raise QuotaError("Đã đạt giới hạn jobs đồng thời")
    
    # 2. Check GPU hours remaining
    remaining = org.max_gpu_hours - org.used_gpu_hours
    if estimated_gpu_hours > remaining:
        raise QuotaError(f"Chỉ còn {remaining:.1f}h GPU, cần {estimated_gpu_hours:.1f}h")
    
    # 3. Warning at 80%
    if org.used_gpu_hours / org.max_gpu_hours > 0.8:
        send_notification(org_admins, "quota_warning", remaining_hours=remaining)
    
    return True

# Mỗi epoch: cập nhật usage
def update_gpu_usage(job_id, epoch_duration_seconds):
    hours_used = epoch_duration_seconds / 3600
    update_job_gpu_seconds(job_id, epoch_duration_seconds)
    update_org_gpu_hours(get_job_org(job_id), hours_used)
```

### 8.3 GPU Resource Scheduling

```
SCHEDULING STRATEGY: Priority Queue với Fair Share

Priority được tính:
  base_priority = job.priority (user set, 1-10)
  wait_bonus = minutes_in_queue * 0.1   (tránh starvation)
  org_fair_share = 1 - (org_current_usage / org_quota) * 0.5

  final_score = base_priority - wait_bonus - org_fair_share
  (lower score = higher priority)

GPU Assignment:
  - Mỗi GPU chạy 1 job tại 1 thời điểm
  - Preemption: Job priority 1 có thể interrupt job priority 10
    (job bị interrupt tự động pause, resume khi có GPU)
  - Multi-GPU: Enterprise jobs có thể dùng nhiều GPU
```

---

## 9. TÍNH NĂNG CỘng TÁC

### 9.1 Workspace Collaboration Features

```
REAL-TIME PRESENCE
├── Khi nhiều user mở cùng 1 job → hiển thị avatar của họ
├── Live cursor trên đồ thị 3D (dùng WebSocket)
└── "User X đang xem epoch 45" indicator

COMMENTING SYSTEM
├── Comment trên job (thread)
├── Comment gắn vào node cụ thể: "@node_4521 tại sao bị misclassify?"
├── Comment gắn vào epoch: "@epoch_42 đây là lúc overfitting bắt đầu"
├── Mention user: "@minh check kết quả này"
└── Resolve/unresolve comment threads

SAVED VIEWS
├── Lưu góc nhìn 3D + filter state + epoch
├── Share saved view với tên: "Cluster A tại epoch 150"
└── Teammate mở saved view → thấy đúng góc nhìn đó

ANNOTATIONS
├── Đánh dấu nodes quan trọng với note
├── Highlight subgraph với color + label
└── Export annotation cùng với report
```

### 9.2 Notification Preferences

```
User có thể cài đặt nhận thông báo qua:
├── In-app (WebSocket push)
├── Email
│   ├── Khi job hoàn thành → Luôn gửi
│   ├── Khi job lỗi → Luôn gửi
│   ├── Khi phát hiện overfitting → Tùy chọn
│   └── Digest hàng ngày → Tùy chọn
└── Webhook (Enterprise)
    └── POST tới URL của user với job result payload
```

---

## 10. BẢO MẬT & AUDIT

### 10.1 Security Measures

```
AUTHENTICATION
├── JWT Access Token: 15 phút TTL, stored in memory (không dùng localStorage)
├── JWT Refresh Token: 7 ngày TTL, stored in httpOnly cookie
├── Rotation: Mỗi lần refresh → cấp refresh token mới, revoke cái cũ
└── MFA: TOTP (Google Authenticator) cho Admin accounts

AUTHORIZATION
├── Row-level security: User chỉ query được data trong scope của mình
├── API key scoping: Key chỉ có quyền read hoặc read+write
└── Rate limiting:
    - Login: 5 lần/15 phút per IP
    - API: 100 req/min per user (Standard), 500/min (Pro)
    - Upload: 10 files/hour per user

DATA ISOLATION
├── Mỗi Org có storage bucket riêng: s3://gnn-vision/{org_id}/
├── Tất cả queries đều filter theo org_id (middleware tự động thêm)
└── Backup: Incremental daily, full weekly, retain 90 days

NETWORK
├── HTTPS only
├── API Gateway với WAF
└── Internal services communicate qua mTLS
```

### 10.2 Audit Log Use Cases

```
ADMIN SỬ DỤNG AUDIT LOG ĐỂ:
├── Điều tra: "Ai đã xóa dataset fraud_q4.csv?"
│   → Filter: action='dataset.delete', resource_id=dataset_id
│
├── Security: "Có bao nhiêu failed login từ IP này?"
│   → Filter: action='auth.failed_login', ip_address='x.x.x.x'
│
├── Usage: "User nào đang chạy nhiều job nhất tháng này?"
│   → Aggregate: action='job.create' GROUP BY user_id, month
│
└── Compliance: "Export tất cả actions của user X trong 30 ngày"
    → Filter: user_id=X, created_at >= 30_days_ago
```

---

## 11. DEPLOYMENT ARCHITECTURE

### 11.1 Infrastructure Overview

```
INTERNET
    │
    ▼
[Cloudflare CDN / WAF]
    │
    ▼
[Load Balancer — NGINX]
    ├──────────────────┬─────────────────────
    ▼                  ▼                    ▼
[Frontend]      [API Servers]        [WebSocket Server]
[React SPA]     [FastAPI x3]         [FastAPI WS x2]
[Static files]  [Stateless]          [Sticky sessions]
    │                  │
    │           ┌──────┴──────┐
    │           ▼             ▼
    │    [PostgreSQL]    [Redis Cluster]
    │    [Primary + 2    [3 nodes]
    │     Replicas]
    │           │
    │           ▼
    │    [Celery Workers]
    │    [GPU Worker x4]  ← Kết nối với GPU pool
    │    [CPU Worker x8]  ← Xử lý dataset, email, v.v.
    │
    └──▶ [MinIO / S3]
         [File storage]
         [Model checkpoints]
         [Dataset files]

MONITORING
    ├── Prometheus + Grafana (metrics)
    ├── Sentry (error tracking)
    ├── ELK Stack (logs)
    └── Uptime monitoring
```

### 11.2 Scaling Strategy

```
HORIZONTAL SCALING TRIGGERS:
├── API Server: CPU > 70% → add instance
├── Celery GPU Worker: Queue depth > 10 → add GPU instance
├── WebSocket: Connections > 1000/instance → add instance
└── PostgreSQL: Reads → Route to replica, Writes → Primary

DATABASE OPTIMIZATION:
├── Partitioning: job_epoch_logs partitioned by job_id (range)
├── Archiving: Jobs older than 6 months moved to cold storage
├── Indexes: Đã định nghĩa ở schema (quan trọng nhất: epoch_logs, notifications)
└── Connection pooling: PgBouncer với max 100 connections/pool
```

---

## 12. CHECKLIST TRIỂN KHAI

### Phase 1 — Foundation (Tuần 1-3)

```
DATABASE
□ Setup PostgreSQL với tất cả bảng theo schema ở mục 3
□ Setup Redis cluster
□ Setup MinIO/S3 buckets theo cấu trúc org_id
□ Viết migration scripts với version control (Alembic)

AUTH SYSTEM
□ Register + Login + JWT flow
□ Email verification
□ Role middleware (check permission trên mọi API)
□ Rate limiting

ORGANIZATION MODULE
□ CRUD Organization
□ CRUD Workspace
□ Invite + join flow
□ Quota initialization khi tạo Org
```

### Phase 2 — Core Features (Tuần 4-8)

```
DATASET MODULE
□ Upload với progress
□ Async processing worker (Celery)
□ Graph statistics computation
□ 3D layout calculation
□ Preview API

TRAINING MODULE
□ Job creation + validation
□ Quota check middleware
□ Job queue (Redis + Celery)
□ GPU scheduler
□ WebSocket streaming metrics
□ Pause/Resume/Stop

ADMIN PORTAL
□ Dashboard với platform stats
□ Org management + quota config
□ Job queue monitor
□ Audit log viewer
```

### Phase 3 — Collaboration & Polish (Tuần 9-12)

```
COLLABORATION
□ Comment system
□ Notification system (in-app + email)
□ Saved views
□ Result sharing (public link)

RESULTS & EXPORT
□ GNNExplainer integration
□ UMAP/t-SNE visualization
□ PDF report export
□ Model checkpoint download

SECURITY & OPS
□ MFA for admin accounts
□ Audit log completeness review
□ Load testing (k6)
□ Backup & restore procedures
□ Monitoring dashboards
```

---

## PHỤ LỤC: ENV VARIABLES

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/gnn_vision
REDIS_URL=redis://localhost:6379/0

# Storage
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=...
MINIO_SECRET_KEY=...
MINIO_BUCKET_PREFIX=gnn-vision

# Auth
JWT_SECRET=... (256-bit random)
JWT_ACCESS_EXPIRE_MINUTES=15
JWT_REFRESH_EXPIRE_DAYS=7

# Email
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=...
EMAIL_FROM=noreply@gnnvision.io

# Workers
CELERY_BROKER_URL=redis://localhost:6379/1
CELERY_RESULT_BACKEND=redis://localhost:6379/2
GPU_WORKER_CONCURRENCY=4
CPU_WORKER_CONCURRENCY=8

# Frontend
NEXT_PUBLIC_API_URL=https://api.gnnvision.io
NEXT_PUBLIC_WS_URL=wss://ws.gnnvision.io

# Feature flags
ENABLE_MFA=true
ENABLE_PUBLIC_SHARING=true
ENABLE_API_KEYS=true
MAX_FILE_UPLOAD_MB=500
```

---

> **Kết**: Tài liệu này mô tả đầy đủ kiến trúc hệ thống GNN Vision multi-user. Một AI developer đọc tài liệu này nên có đủ context để implement từng module một cách độc lập mà không mâu thuẫn với nhau. Bắt đầu từ **Phase 1 → Auth → Organization → Dataset → Training** theo thứ tự dependency.

---
*Document version: 2.0.0 | Cập nhật: 2026 | Dành cho: Developer, AI Coding Assistant*
