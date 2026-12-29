import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, Mail, Save, User } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Loading from '../../components/common/Loading';
import Card, { CardHeader } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';
import { profileService } from '../../services/profileService';
import { getErrorMessage } from '../../services/api';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();

  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({
    nama: user?.nama || '',
    email: user?.email || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileMessage, setProfileMessage] = useState('');

  const [passwordForm, setPasswordForm] = useState({
    password_lama: '',
    password_baru: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    profileService
      .getProfile()
      .then((data) => {
        if (data) {
          setProfileForm({ nama: data.nama || '', email: data.email || '' });
          updateUser(data);
        }
      })
      .catch(() => {
        // Gunakan data sesi tersimpan jika gagal mengambil profil terbaru
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileMessage('');
    if (!profileForm.nama.trim() || !profileForm.email.trim()) {
      setProfileError('Nama dan email wajib diisi.');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await profileService.updateProfile({
        nama: profileForm.nama.trim(),
        email: profileForm.email.trim(),
      });
      if (res.data) updateUser(res.data);
      setProfileMessage(res.message || 'Profil berhasil diperbarui.');
    } catch (err) {
      setProfileError(getErrorMessage(err, 'Gagal memperbarui profil.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordMessage('');

    if (!passwordForm.password_lama || !passwordForm.password_baru) {
      setPasswordError('Semua kolom password wajib diisi.');
      return;
    }
    if (passwordForm.password_baru.length < 8) {
      setPasswordError('Password baru minimal 8 karakter.');
      return;
    }
    if (passwordForm.password_baru !== passwordForm.confirmPassword) {
      setPasswordError('Konfirmasi password baru tidak cocok.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await profileService.changePassword({
        password_lama: passwordForm.password_lama,
        password_baru: passwordForm.password_baru,
      });
      setPasswordForm({
        password_lama: '',
        password_baru: '',
        confirmPassword: '',
      });
      setPasswordMessage(
        res.message || 'Password berhasil diperbarui. Silakan login kembali.'
      );
    } catch (err) {
      setPasswordError(getErrorMessage(err, 'Gagal mengubah password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setConfirmLogout(false);
    navigate('/login');
  };

  if (loading) {
    return <Loading text="Memuat profil..." className="py-20" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profil Saya"
        description="Kelola informasi akun dan keamanan kata sandi Anda."
        action={
          <Button
            variant="danger"
            icon={LogOut}
            onClick={() => setConfirmLogout(true)}
          >
            Keluar
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Informasi Akun"
            subtitle="Perbarui nama dan alamat email Anda"
          />

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <Input
              label="Nama Lengkap"
              icon={User}
              value={profileForm.nama}
              onChange={(e) =>
                setProfileForm((prev) => ({ ...prev, nama: e.target.value }))
              }
              required
            />
            <Input
              label="Email"
              type="email"
              icon={Mail}
              value={profileForm.email}
              onChange={(e) =>
                setProfileForm((prev) => ({ ...prev, email: e.target.value }))
              }
              required
            />

            {profileError && (
              <p className="text-xs font-medium text-[#DC2626] bg-red-50 border border-[#FECACA] rounded-xl px-3 py-2">
                {profileError}
              </p>
            )}
            {profileMessage && (
              <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                {profileMessage}
              </p>
            )}

            <div className="flex justify-end">
              <Button type="submit" loading={savingProfile} icon={Save}>
                Simpan Profil
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <CardHeader
            title="Ubah Password"
            subtitle="Gunakan kombinasi kata sandi minimal 8 karakter"
          />

          <form onSubmit={handleChangePassword} className="space-y-4">
            <Input
              label="Password Saat Ini"
              type="password"
              icon={KeyRound}
              value={passwordForm.password_lama}
              onChange={(e) =>
                setPasswordForm((prev) => ({
                  ...prev,
                  password_lama: e.target.value,
                }))
              }
              required
            />
            <Input
              label="Password Baru"
              type="password"
              icon={KeyRound}
              value={passwordForm.password_baru}
              onChange={(e) =>
                setPasswordForm((prev) => ({
                  ...prev,
                  password_baru: e.target.value,
                }))
              }
              required
            />
            <Input
              label="Konfirmasi Password Baru"
              type="password"
              icon={KeyRound}
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({
                  ...prev,
                  confirmPassword: e.target.value,
                }))
              }
              required
            />

            {passwordError && (
              <p className="text-xs font-medium text-[#DC2626] bg-red-50 border border-[#FECACA] rounded-xl px-3 py-2">
                {passwordError}
              </p>
            )}
            {passwordMessage && (
              <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                {passwordMessage}
              </p>
            )}

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="secondary"
                loading={savingPassword}
                icon={KeyRound}
              >
                Ubah Password
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Keluar dari RuangKu"
        message="Apakah Anda yakin ingin keluar dari akun Anda?"
        confirmText="Ya, Keluar"
      />
    </div>
  );
}
