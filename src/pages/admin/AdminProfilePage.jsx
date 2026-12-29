import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Mail, Save, ShieldCheck, User } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Loading from '../../components/common/Loading';
import Card, { CardHeader } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../hooks/useAuth';
import { profileService } from '../../services/profileService';
import { getErrorMessage } from '../../services/api';

export default function AdminProfilePage() {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    nama: user?.nama || 'Admin Fapertek',
    email: user?.email || '',
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [savedMessage, setSavedMessage] = useState('');
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    profileService
      .getProfile()
      .then((data) => {
        if (data) {
          setForm({ nama: data.nama || '', email: data.email || '' });
          updateUser(data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSavedMessage('');
    if (!form.nama.trim() || !form.email.trim()) {
      setErrorMessage('Nama dan email wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      const res = await profileService.updateProfile({
        nama: form.nama.trim(),
        email: form.email.trim(),
      });
      if (res.data) updateUser(res.data);
      setSavedMessage(res.message || 'Profil administrator berhasil diperbarui.');
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Gagal memperbarui profil.'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setConfirmLogout(false);
    navigate('/login');
  };

  if (loading) {
    return <Loading text="Memuat profil admin..." className="py-20" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profil Admin"
        description="Informasi akun administrator RuangKu Fapertek UMY."
        badge={<Badge variant="primary">Administrator</Badge>}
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

      <Card className="max-w-2xl">
        <CardHeader
          title="Detail Akun Administrator"
          subtitle="Perbarui informasi akun jika diperlukan"
          action={<ShieldCheck className="w-5 h-5 text-[#DC2626]" />}
        />

        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Nama Administrator"
            icon={User}
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            required
          />
          <Input
            label="Email"
            type="email"
            icon={Mail}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          {errorMessage && (
            <p className="text-xs font-medium text-[#DC2626] bg-red-50 border border-[#FECACA] rounded-xl px-3 py-2">
              {errorMessage}
            </p>
          )}
          {savedMessage && (
            <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              {savedMessage}
            </p>
          )}

          <div className="flex justify-end">
            <Button type="submit" loading={saving} icon={Save}>
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </Card>

      <ConfirmDialog
        isOpen={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Keluar dari Panel Admin"
        message="Apakah Anda yakin ingin keluar dari sesi administrator?"
        confirmText="Ya, Keluar"
      />
    </div>
  );
}
