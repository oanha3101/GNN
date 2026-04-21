import { useEffect } from 'react';
import { useAppStore } from '../../store/useAppStore';
import AnimatedNodesBackground from '../universe/AnimatedNodesBackground';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

export default function LandingPage() {
  const { setWarping } = useAppStore();
  const navigate = useNavigate();

  useEffect(() => {
    // Subtle warp effect on mount
    setWarping(false);
  }, [setWarping]);

  const features = [
    { icon: '🌐', title: 'Trực quan hóa thời gian thực', desc: 'Xem GNN của bạn học tập trong thời gian thực với các hoạt ảnh đồ thị và embedding nút tương tác.' },
    { icon: '📊', title: 'Đa kiến trúc', desc: 'Hỗ trợ GCN, GAT và GraphSAGE với các siêu tham số tùy chỉnh.' },
    { icon: '📈', title: 'Chỉ số huấn luyện trực tiếp', desc: 'Theo dõi loss, độ chính xác và các chỉ số khác khi mô hình huấn luyện qua từng epoch.' },
    { icon: '💾', title: 'Tải dữ liệu dễ dàng', desc: 'Chỉ cần tải lên tệp CSV nút và cạnh của bạn để bắt đầu thử nghiệm.' },
    { icon: '🔬', title: 'Phân tích toàn diện', desc: 'Ma trận nhầm lẫn, trực quan hóa embedding và dự đoán chi tiết từng nút.' },
    { icon: '🛡️', title: 'Sẵn sàng cho nghiên cứu', desc: 'Được xây dựng cho các nhà nghiên cứu và sinh viên tìm hiểu về Graph Neural Networks.' },
  ];

  const models = [
    { icon: '🕸️', name: 'GCN', fullName: 'Graph Convolutional Network', desc: 'Tổng hợp các đặc trưng lân cận bằng cách sử dụng tích chập phổ. Hiệu quả cho các tác vụ phân loại nút bán giám sát.', color: '#E040FB' },
    { icon: '🎯', name: 'GAT', fullName: 'Graph Attention Network', desc: 'Sử dụng cơ chế chú ý để đánh trọng số tầm quan trọng của lân cận. Tuyệt vời cho các đồ thị không đồng nhất.', color: '#00E5FF' },
    { icon: '🧠', name: 'GraphSAGE', fullName: 'Sample & Aggregate', desc: 'Lấy mẫu và tổng hợp các đặc trưng từ các lân cận cục bộ. Có thể mở rộng cho các đồ thị lớn.', color: '#00C853' },
  ];

  const tasks = [
    { num: '01', name: 'Node Classification', desc: 'Phân loại nút' },
    { num: '02', name: 'Link Prediction', desc: 'Dự đoán liên kết' },
    { num: '03', name: 'Graph Classification', desc: 'Phân loại đồ thị' },
    { num: '04', name: 'Node Regression', desc: 'Hồi quy nút' },
    { num: '05', name: 'Link Regression', desc: 'Hồi quy cạnh' },
    { num: '06', name: 'Community Detection', desc: 'Phát hiện cộng đồng' },
  ];

  const team = [
    { name: 'Nguyễn Thanh Huyền', role: 'Lead Developer', initial: 'H' },
    { name: 'Hà Thị Kim Oanh', role: 'Co-Developer', initial: 'O' },
  ];

  const handleStart = () => {
    navigate('/login');
  };

  return (
    <div className="landing-page">
      <AnimatedNodesBackground />
      
      {/* Header */}
      <header className="landing-header">
        <div className="landing-container-wide">
          <div className="landing-nav">
            <div className="landing-logo">
              <span className="logo-icon">🌌</span>
              <span className="logo-text">GNN<span className="accent">.</span>VISION</span>
            </div>
            <nav className="nav-links">
              <a href="#features">Tính năng</a>
              <a href="#models">Mô hình</a>
              <a href="#about">Về dự án</a>
            </nav>
            <div className="nav-actions">
              <button className="btn-ghost" onClick={handleStart}>Đăng nhập</button>
              <button className="btn-solid" onClick={handleStart}>Bắt đầu ngay →</button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="landing-container">
          <div className="hero-content">
            <div className="hero-badge">
              <span>🚀 ĐỒ ÁN PBL5 • GRAPH NEURAL NETWORKS</span>
            </div>
            <h1 className="hero-title">
              Trực quan hóa <br/>
              <span className="text-gradient">Mạng Nơ-ron Đồ thị</span>
            </h1>
            <p className="hero-subtitle">
              Nền tảng tương tác để huấn luyện, trực quan hóa và phân tích Graph Neural Networks. 
              Xem mô hình của bạn học tập trong thời gian thực với các hình ảnh trực quan tuyệt đẹp.
            </p>
            <div className="hero-btns">
              <button className="btn-solid" onClick={handleStart}>Bắt đầu thử nghiệm →</button>
              <button className="btn-ghost" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>Xem demo ↓</button>
            </div>
            <div className="hero-stats">
              <div className="stat-item"><span className="stat-val">3</span><span className="stat-lab">Model Types</span></div>
              <div className="stat-item"><span className="stat-val">6</span><span className="stat-lab">Task Types</span></div>
              <div className="stat-item"><span className="stat-val">RT</span><span className="stat-lab">Real-time</span></div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="mock-dashboard">
              <div className="mock-header">
                <div className="dots"><span className="r"></span><span className="y"></span><span className="g"></span></div>
                <span className="title">GNN Training Studio</span>
              </div>
              <div className="mock-graph">
                <div className="node-ring">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="mock-node" style={{
                      transform: `rotate(${i * 72}deg) translateY(-60px)`
                    }}>{i+1}</div>
                  ))}
                </div>
              </div>
              <div className="mock-metrics">
                <div className="metric"><span>Epoch</span><strong>150/200</strong></div>
                <div className="metric"><span>Loss</span><strong className="red">0.234</strong></div>
                <div className="metric"><span>Accuracy</span><strong className="green">84.7%</strong></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about-section">
        <div className="landing-container">
          <div className="about-grid">
            <div className="about-info">
              <div className="section-tag">VỀ DỰ ÁN</div>
              <h2 className="section-title">Hiểu về Graph Neural Networks</h2>
              <p>Graph Neural Networks (GNN) là một lớp các mô hình học sâu được thiết kế đặc biệt cho dữ liệu cấu trúc đồ thị. Không giống như mạng nơ-ron truyền thống, GNN xử lý dữ liệu nơi các thực thể được kết nối bởi các mối quan hệ phức tạp.</p>
              <div className="check-list">
                <div className="check-item"><span>✓</span> Trực quan hóa tương tác từng epoch</div>
                <div className="check-item"><span>✓</span> Hỗ trợ nhiều kiến trúc GNN</div>
                <div className="check-item"><span>✓</span> Phân tích toàn diện sau huấn luyện</div>
              </div>
            </div>
            <div className="about-card">
              <h3>Cách GNN Học tập</h3>
              <div className="step-list">
                <div className="step">
                  <span className="step-num">1</span>
                  <div><strong>Truyền thông điệp</strong><p>Các nút trao đổi thông tin với lân cận</p></div>
                </div>
                <div className="step">
                  <span className="step-num">2</span>
                  <div><strong>Tổng hợp</strong><p>Kết hợp thông tin từ mọi lân cận</p></div>
                </div>
                <div className="step">
                  <span className="step-num">3</span>
                  <div><strong>Cập nhật</strong><p>Cập nhật đặc trưng qua các lớp nơ-ron</p></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="features-section">
        <div className="landing-container">
          <div className="section-center">
            <div className="section-tag">TÍNH NĂNG</div>
            <h2 className="section-title">Công cụ mạnh mẽ cho nghiên cứu GNN</h2>
          </div>
          <div className="features-grid">
            {features.map((f, i) => (
              <div key={i} className="feature-card">
                <div className="feat-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Models Section */}
      <section id="models" className="models-section">
        <div className="landing-container">
          <div className="section-center">
            <div className="section-tag">KIẾN TRÚC</div>
            <h2 className="section-title">Ba mô hình nền tảng</h2>
          </div>
          <div className="models-grid">
            {models.map((m, i) => (
              <div key={i} className="model-card" style={{ borderColor: `${m.color}40` }}>
                <div className="model-icon" style={{ background: `${m.color}20`, color: m.color }}>{m.icon}</div>
                <h3 style={{ color: m.color }}>{m.name}</h3>
                <div className="full-name">{m.fullName}</div>
                <p>{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tasks Grid */}
      <section className="tasks-section">
        <div className="landing-container">
          <div className="section-center">
            <div className="section-tag">NHIỆM VỤ</div>
            <h2 className="section-title">Sáu nhiệm vụ học tập đồ thị</h2>
          </div>
          <div className="tasks-grid">
            {tasks.map((t, i) => (
              <div key={i} className="task-mini-card">
                <div className="task-num">{t.num}</div>
                <h4>{t.name}</h4>
                <p>{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="landing-logo">
                <span className="logo-icon">🌌</span>
                <span className="logo-text">GNN<span className="accent">.</span>VISION</span>
              </div>
              <p>Nền tảng trực quan hóa tương tác cho GNN, xây dựng cho nghiên cứu và giáo dục.</p>
            </div>
            <div className="footer-links">
              <h4>Liên kết</h4>
              <a href="#about">Giới thiệu</a>
              <a href="#features">Tính năng</a>
              <a href="#models">Mô hình</a>
            </div>
            <div className="footer-team">
              <h4>Phát triển bởi</h4>
              {team.map((m, i) => (
                <div key={i} className="team-member">
                  <div className="avatar">{m.initial}</div>
                  <div>
                    <div className="name">{m.name}</div>
                    <div className="role">{m.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2026 GNN Visualizer. Đồ án PBL5 - Đại học Bách khoa Đà Nẵng</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
