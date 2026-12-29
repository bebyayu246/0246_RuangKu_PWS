import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User, UserPlus } from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import ErrorMessage from '../../components/common/ErrorMessage';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    nama: '',
    email: '',
    password: '',
    confirmPassword: '',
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
    if (!form.nama.trim()) {
      nextErrors.nama = 'Nama lengkap wajib diisi.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Email wajib diisi.';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      nextErrors.email = 'Format email tidak valid.';
    }
    if (!form.password) {
      nextErrors.password = 'Password wajib diisi.';
    } else if (form.password.length < 8) {
      nextErrors.password = 'Password minimal 8 karakter.';
    }
    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Konfirmasi password wajib diisi.';
    } else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Konfirmasi password tidak cocok.';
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
      await register(form.nama.trim(), form.email.trim(), form.password);
      navigate('/login', {
        replace: true,
        state: { message: 'Registrasi berhasil. Silakan masuk dengan akun Anda.' },
      });
    } catch (error) {
      setFormError(
        getErrorMessage(error, 'Registrasi gagal. Silakan periksa kembali data Anda.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Daftar Akun Baru"
      subtitle="Buat akun RuangKu untuk mulai meminjam ruangan di Fapertek UMY."
    >
      {formError && <ErrorMessage message={formError} className="mb-5" />}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Nama Lengkap"
          name="nama"
          type="text"
          placeholder="Contoh: Andi Pratama"
          icon={User}
          value={form.nama}
          onChange={handleChange}
          error={errors.nama}
          required
        />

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
          placeholder="Minimal 8 karakter"
          icon={Lock}
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          required
        />

        <Input
          label="Konfirmasi Password"
          name="confirmPassword"
          type="password"
          placeholder="Ulangi password"
          icon={Lock}
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          required
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={loading}
          icon={UserPlus}
          className="mt-2"
        >
          Daftar
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#6B7280]">
        Sudah memiliki akun?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#DC2626] hover:text-[#991B1B] hover:underline"
        >
          Kembali ke Login
        </Link>
      </p>
    </AuthLayout>
  );
}
