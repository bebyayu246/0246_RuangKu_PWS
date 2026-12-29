import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card from '../../components/ui/Card';
import SearchBar from '../../components/ui/SearchBar';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { scheduleService } from '../../services/scheduleService';
import { roomService } from '../../services/roomService';
import { getErrorMessage } from '../../services/api';
import { formatDate, formatTime } from '../../utils/formatters';

const INITIAL_FORM = {
  room_id: '',
  nama_kegiatan: '',
  tanggal: '',
  jam_mulai: '08:00',
  jam_selesai: '10:00',
  keterangan: '',
};

export default function AdminSchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [schedulesData, roomsData] = await Promise.all([
        scheduleService.getAll(),
        roomService.getAll(),
      ]);
      setSchedules(schedulesData);
      setRooms(roomsData);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat data jadwal.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return schedules;
    return schedules.filter(
      (s) =>
        s.room?.nama_ruangan?.toLowerCase().includes(q) ||
        s.nama_kegiatan?.toLowerCase().includes(q) ||
        s.tanggal?.toLowerCase().includes(q)
    );
  }, [schedules, search]);

  const openCreate = () => {
    setEditingItem(null);
    setForm({
      ...INITIAL_FORM,
      room_id: rooms[0]?.id ? String(rooms[0].id) : '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      room_id: String(item.room_id || ''),
      nama_kegiatan: item.nama_kegiatan || '',
      tanggal: item.tanggal || '',
      jam_mulai: formatTime(item.jam_mulai),
      jam_selesai: formatTime(item.jam_selesai),
      keterangan: item.keterangan || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        room_id: Number(form.room_id),
        nama_kegiatan: form.nama_kegiatan.trim(),
        tanggal: form.tanggal,
        jam_mulai: form.jam_mulai,
        jam_selesai: form.jam_selesai,
        keterangan: form.keterangan.trim() || null,
      };
      if (editingItem) {
        await scheduleService.update(editingItem.id, payload);
      } else {
        await scheduleService.create(payload);
      }
      setModalOpen(false);
      await fetchData();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Gagal menyimpan jadwal.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await scheduleService.remove(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal menghapus jadwal.'));
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'room',
      label: 'Ruangan',
      render: (row) => (
        <span className="font-semibold text-[#1F2937]">
          {row.room?.nama_ruangan || '-'}
        </span>
      ),
    },
    {
      key: 'tanggal',
      label: 'Tanggal',
      render: (row) => formatDate(row.tanggal),
    },
    {
      key: 'time',
      label: 'Jam',
      render: (row) =>
        `${formatTime(row.jam_mulai)} - ${formatTime(row.jam_selesai)} WIB`,
    },
    { key: 'nama_kegiatan', label: 'Kegiatan' },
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
        title="Kelola Jadwal"
        description="Atur jadwal rutin perkuliahan atau pemakaian ruangan."
        action={
          <Button icon={Plus} onClick={openCreate}>
            Tambah Jadwal
          </Button>
        }
      />

      {error && <ErrorMessage message={error} onRetry={fetchData} />}

      <Card padding="p-4">
        <div className="max-w-md">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Cari ruangan, kegiatan, atau tanggal..."
          />
        </div>
      </Card>

      <Card>
        <Table columns={columns} data={filtered} loading={loading} />
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Jadwal' : 'Tambah Jadwal'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <ErrorMessage message={formError} />}
          <div>
            <label className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Ruangan <span className="text-[#DC2626]">*</span>
            </label>
            <select
              value={form.room_id}
              onChange={(e) => setForm({ ...form, room_id: e.target.value })}
              required
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:border-[#DC2626] focus:ring-4 focus:ring-[#FECACA]/70"
            >
              <option value="">-- Pilih Ruangan --</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nama_ruangan}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Tanggal"
            type="date"
            value={form.tanggal}
            onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Jam Mulai"
              type="time"
              value={form.jam_mulai}
              onChange={(e) => setForm({ ...form, jam_mulai: e.target.value })}
              required
            />
            <Input
              label="Jam Selesai"
              type="time"
              value={form.jam_selesai}
              onChange={(e) => setForm({ ...form, jam_selesai: e.target.value })}
              required
            />
          </div>
          <Input
            label="Nama Kegiatan"
            value={form.nama_kegiatan}
            onChange={(e) => setForm({ ...form, nama_kegiatan: e.target.value })}
            placeholder="Contoh: Kuliah Pengembangan Web Service"
            required
          />
          <Input
            label="Keterangan"
            value={form.keterangan}
            onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            placeholder="Opsional"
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
        title="Hapus Jadwal"
        message={`Apakah Anda yakin ingin menghapus jadwal "${deleteTarget?.nama_kegiatan}"?`}
        confirmText="Ya, Hapus"
      />
    </div>
  );
}
