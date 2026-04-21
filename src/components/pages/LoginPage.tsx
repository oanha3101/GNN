// LoginPage — Split panel layout (restored, aligned)
import { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { useNavigate } from 'react-router-dom';
import AnimatedNodesBackground from '../universe/AnimatedNodesBackground';
import './LoginPage.css';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);
  const { login, isWarping } = useAppStore();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Vui lòng nhập đầy đủ thông tin');
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
      return;
    }
    const success = login(username, password);
    if (success) {
      navigate('/app');
    } else {
      setError('Đăng nhập thất bại. Vui lòng kiểm tra lại.');
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
    }
  };

  return (
    <div className={`login-page ${isWarping ? 'warping' : ''}`}>
      <AnimatedNodesBackground />

      <div className="login-split-container">
        {/* Left Panel: Branding */}
        <div className="login-brand-panel">
          <div className="brand-content">
            <div className="brand-logo-group">
              <div className="brand-logo-icon">🌌</div>
              <div>
                <div className="brand-name">GNN<span className="accent-dot">.</span>VISION</div>
                <div className="brand-tagline">GRAPH NEURAL NETWORK PLATFORM</div>
              </div>
            </div>

            <div className="brand-hero-text">
              <h1 className="hero-title">
                Khám phá <br/>
                <span className="text-gradient">Vũ trụ đồ thị</span>
              </h1>
              <p className="hero-desc">
                Nền tảng trực quan hóa và huấn luyện Graph Neural Networks.
                Xem mô hình học tập trong thời gian thực.
              </p>
            </div>

            <div className="brand-features">
              <div className="feature-item"><span className="check-icon">✓</span> 3D Graph Visualization</div>
              <div className="feature-item"><span className="check-icon">✓</span> Real-time Training Monitor</div>
              <div className="feature-item"><span className="check-icon">✓</span> Multi-architecture Support</div>
            </div>

            <div className="brand-stats-grid">
              <div className="stat-card"><span className="stat-num">3</span><span className="stat-label">Models</span></div>
              <div className="stat-card active"><span className="stat-num">6</span><span className="stat-label">Tasks</span></div>
              <div className="stat-card"><span className="stat-num">RT</span><span className="stat-label">Real-time</span></div>
              <div className="stat-card"><span className="stat-num">3D</span><span className="stat-label">Visual</span></div>
            </div>
          </div>
        </div>

        {/* Right Panel: Login Form */}
        <div className="login-form-panel">
          <div className={`login-container ${shaking ? 'shake' : ''}`}>
            <div className="login-header">
              <h2 className="login-welcome">Chào mừng trở lại</h2>
              <p className="login-subtitle">Nhập thông tin xác thực để truy cập hệ thống</p>
            </div>

            {/* Demo chip */}
            <div className="demo-chip">
              💡 Demo: <code>admin</code> / <code>admin123</code>
            </div>

            <form className="login-form" onSubmit={handleSubmit}>
              <div className="input-group">
                <label className="input-label">Tên đăng nhập hoặc Email</label>
                <div className="input-wrapper">
                  <span className="input-icon">👤</span>
                  <input
                    id="login-username"
                    className="cosmic-input"
                    type="text"
                    placeholder="admin hoặc guest"
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); setError(''); }}
                  />
                </div>
              </div>

              <div className="input-group">
                <div className="label-row">
                  <label className="input-label">Mật khẩu</label>
                  <a href="#" className="forgot-link">Quên mật khẩu?</a>
                </div>
                <div className="input-wrapper">
                  <span className="input-icon">🔒</span>
                  <input
                    id="login-password"
                    className="cosmic-input"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  />
                  <button type="button" className="eye-toggle" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                    {showPassword ? '👁️' : '🙈'}
                  </button>
                </div>
              </div>

              <div className="form-options">
                <label className="checkbox-container">
                  <input type="checkbox" />
                  Ghi nhớ đăng nhập trong 30 ngày
                </label>
              </div>

              {error && <div className="login-error-alert"><span>⚠️</span>{error}</div>}

              <button id="login-submit" className="btn-solid login-btn" type="submit">
                ĐĂNG NHẬP HỆ THỐNG →
              </button>
            </form>

            <p className="login-footer">
              Chưa có tài khoản? <a href="#" className="register-link">Đăng ký ngay</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
