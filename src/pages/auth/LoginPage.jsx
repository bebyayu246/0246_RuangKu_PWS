import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, LogIn, Mail } from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import ErrorMessage from '../../components/common/ErrorMessage';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const successMessage = location.state?.message || '';

  const [idleMessage, setIdleMessage] = useState('');

  useEffect(() => {
    const msg = sessionStorage.getItem('idleLogoutMessage');
    if (msg) {
      setIdleMessage(msg);
      sessionStorage.removeItem('idleLogoutMessage');
    }
  }, []);

  const [form, setForm] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (formError) setFormError('');
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.email.trim()) {
      nextErrors.email = 'Email wajib diisi.';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      nextErrors.email = 'Format email tidak valid.';
    }
    if (!form.password) {
      nextErrors.password = 'Password wajib diisi.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setFormError('');
    try {
      const userData = await login(form.email.trim(), form.password);
      navigate(
        userData?.role === 'admin' ? '/admin/dashboard' : '/dashboard',
        { replace: true }
      );
    } catch (error) {
      setFormError(
        getErrorMessage(error, 'Email atau password salah. Silakan coba lagi.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Masuk ke RuangKu"
      subtitle="Gunakan akun UMY Anda untuk mengakses layanan peminjaman ruangan."
    >
      {successMessage && (
        <p className="mb-5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          {successMessage}
        </p>
      )}

      {idleMessage && (
        <ErrorMessage
          title="Sesi Berakhir"
          message={idleMessage}
          className="mb-5"
        />
      )}

      {formError && <ErrorMessage message={formError} className="mb-5" />}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="nama@umy.ac.id"
          icon={Mail}
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          required
        />

        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="Masukkan password"
          icon={Lock}
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          required
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={loading}
          icon={LogIn}
          className="mt-2"
        >
          Masuk
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#6B7280]">
        Belum punya akun?{' '}
        <Link
          to="/register"
          className="font-semibold text-[#DC2626] hover:text-[#991B1B] hover:underline"
        >
          Daftar akun sekarang
        </Link>
      </p>
    </AuthLayout>
  );
}
