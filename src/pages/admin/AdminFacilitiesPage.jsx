import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DoorOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card from '../../components/ui/Card';
import SearchBar from '../../components/ui/SearchBar';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { facilityService } from '../../services/facilityService';
import { getErrorMessage } from '../../services/api';

const INITIAL_FORM = { nama_fasilitas: '', deskripsi: '' };

export default function AdminFacilitiesPage() {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchFacilities = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await facilityService.getAll();
      setFacilities(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat data fasilitas.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFacilities();
  }, [fetchFacilities]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return facilities;
    return facilities.filter(
      (f) =>
        f.nama_fasilitas?.toLowerCase().includes(q) ||
        f.deskripsi?.toLowerCase().includes(q)
    );
  }, [facilities, search]);

  const openCreate = () => {
    setEditingItem(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      nama_fasilitas: item.nama_fasilitas || '',
      deskripsi: item.deskripsi || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editingItem) {
        await facilityService.update(editingItem.id, form);
      } else {
        await facilityService.create(form);
      }
      setModalOpen(false);
      await fetchFacilities();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Gagal menyimpan data fasilitas.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await facilityService.remove(deleteTarget.id);
      setDeleteTarget(null);
      await fetchFacilities();
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal menghapus fasilitas.'));
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'nama_fasilitas',
      label: 'Nama Fasilitas',
      render: (row) => (
        <span className="font-semibold text-[#1F2937]">
          {row.nama_fasilitas}
        </span>
      ),
    },
    {
      key: 'deskripsi',
      label: 'Keterangan',
      render: (row) => (
        <span className="text-sm text-[#6B7280]">{row.deskripsi || '-'}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            icon={Pencil}
            onClick={() => openEdit(row)}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={Trash2}
            onClick={() => setDeleteTarget(row)}
            className="text-[#DC2626]"
          >
            Hapus
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kelola Fasilitas"
        description="Buat master daftar fasilitas, lalu pasangkan ke masing-masing ruangan melalui menu Kelola Ruangan."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/admin/rooms">
              <Button variant="outline" icon={DoorOpen}>
                Pasangkan ke Ruangan
              </Button>
            </Link>
            <Button icon={Plus} onClick={openCreate}>
              Tambah Fasilitas
            </Button>
          </div>
        }
      />

      {error && <ErrorMessage message={error} onRetry={fetchFacilities} />}

      <Card padding="p-4">
        <div className="max-w-md">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Cari nama fasilitas..."
          />
        </div>
      </Card>

      <Card>
        <Table columns={columns} data={filtered} loading={loading} />
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Fasilitas' : 'Tambah Fasilitas'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <ErrorMessage message={formError} />}
          <Input
            label="Nama Fasilitas"
            value={form.nama_fasilitas}
            onChange={(e) =>
              setForm({ ...form, nama_fasilitas: e.target.value })
            }
            placeholder="Contoh: Proyektor LCD"
            required
          />
          <Input
            label="Keterangan"
            value={form.deskripsi}
            onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
            placeholder="Deskripsi singkat fasilitas"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" loading={saving}>
              {editingItem ? 'Simpan Perubahan' : 'Tambah'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Hapus Fasilitas"
        message={`Apakah Anda yakin ingin menghapus fasilitas ${deleteTarget?.nama_fasilitas}?`}
        confirmText="Ya, Hapus"
      />
    </div>
  );
}
