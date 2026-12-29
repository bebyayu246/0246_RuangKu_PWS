import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, PlusCircle, XCircle } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import SearchBar from '../../components/ui/SearchBar';
import Input from '../../components/ui/Input';
import { bookingService } from '../../services/bookingService';
import { getErrorMessage } from '../../services/api';
import { formatDate, formatTime, getTodayDateString } from '../../utils/formatters';

export default function BookingsHistoryPage() {
  const today = getTodayDateString();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [detailItem, setDetailItem] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [cancelItem, setCancelItem] = useState(null);
  const [editForm, setEditForm] = useState({
    tanggal_peminjaman: '',
    jam_mulai: '',
    jam_selesai: '',
    tujuan: '',
  });

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await bookingService.getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat riwayat peminjaman.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const filteredBookings = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return bookings;
    return bookings.filter(
      (b) =>
        b.room?.nama_ruangan?.toLowerCase().includes(keyword) ||
        b.tujuan?.toLowerCase().includes(keyword) ||
        b.status?.toLowerCase().includes(keyword)
    );
  }, [bookings, search]);

  const handleOpenEdit = (item) => {
    setActionError('');
    setEditItem(item);
    setEditForm({
      tanggal_peminjaman: item.tanggal_peminjaman,
      jam_mulai: formatTime(item.jam_mulai),
      jam_selesai: formatTime(item.jam_selesai),
      tujuan: item.tujuan,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editItem) return;
    if (editForm.tanggal_peminjaman < today) {
      setActionError('Tanggal peminjaman tidak boleh kurang dari hari ini.');
      return;
    }
    if (editForm.jam_selesai <= editForm.jam_mulai) {
      setActionError('Jam selesai harus lebih besar dari jam mulai.');
      return;
    }
    setActionLoading(true);
    setActionError('');
    try {
      await bookingService.update(editItem.id, {
        room_id: editItem.room_id,
        ...editForm,
      });
      setEditItem(null);
      await fetchBookings();
    } catch (err) {
      setActionError(getErrorMessage(err, 'Gagal memperbarui pengajuan.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelItem) return;
    setActionLoading(true);
    setActionError('');
    try {
      await bookingService.cancel(cancelItem.id);
      setCancelItem(null);
      await fetchBookings();
    } catch (err) {
      setActionError(getErrorMessage(err, 'Gagal membatalkan peminjaman.'));
      setCancelItem(null);
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: 'room',
      label: 'Ruangan',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#1F2937]">
            {row.room?.nama_ruangan || '-'}
          </p>
          <p className="text-xs text-[#6B7280]">
            {row.room?.building?.nama_gedung || '-'}
          </p>
        </div>
      ),
    },
    {
      key: 'tanggal_peminjaman',
      label: 'Tanggal & Jam',
      render: (row) => (
        <div className="whitespace-nowrap">
          <p className="text-sm text-[#1F2937]">
            {formatDate(row.tanggal_peminjaman)}
          </p>
          <p className="text-xs text-[#6B7280]">
            {formatTime(row.jam_mulai)} - {formatTime(row.jam_selesai)} WIB
          </p>
        </div>
      ),
    },
    {
      key: 'tujuan',
      label: 'Tujuan',
      render: (row) => (
        <p className="text-sm text-[#6B7280] max-w-xs truncate">{row.tujuan}</p>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            icon={Eye}
            onClick={() => setDetailItem(row)}
          >
            Detail
          </Button>
          {row.status === 'pending' && (
            <>
              <Button
                size="sm"
                variant="secondary"
                icon={Pencil}
                onClick={() => handleOpenEdit(row)}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                icon={XCircle}
                onClick={() => {
                  setActionError('');
                  setCancelItem(row);
                }}
                className="text-[#DC2626]"
              >
                Batalkan
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Riwayat Peminjaman"
        description="Daftar pengajuan peminjaman ruangan Anda beserta status persetujuannya."
        action={
          <Link to="/bookings/create">
            <Button icon={PlusCircle}>Ajukan Baru</Button>
          </Link>
        }
      />

      {error && <ErrorMessage message={error} onRetry={fetchBookings} />}
      {actionError && <ErrorMessage message={actionError} />}

      <Card padding="p-4">
        <div className="max-w-md">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Cari ruangan, tujuan, atau status..."
          />
        </div>
      </Card>

      <Card>
        <Table
          columns={columns}
          data={filteredBookings}
          loading={loading}
          emptyTitle="Belum ada riwayat peminjaman"
          emptyDescription="Anda belum memiliki pengajuan peminjaman yang cocok dengan pencarian."
        />
      </Card>

      {/* Modal Detail */}
      <Modal
        isOpen={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title="Detail Peminjaman"
        footer={
          <Button variant="outline" onClick={() => setDetailItem(null)}>
            Tutup
          </Button>
        }
      >
        {detailItem && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-[#6B7280]">Status</span>
              <Badge status={detailItem.status} />
            </div>
            <div>
              <p className="text-xs text-[#6B7280]">Ruangan</p>
              <p className="font-semibold text-[#1F2937]">
                {detailItem.room?.nama_ruangan} —{' '}
                {detailItem.room?.building?.nama_gedung || '-'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B7280]">Tanggal & Jam</p>
              <p className="font-medium text-[#1F2937]">
                {formatDate(detailItem.tanggal_peminjaman)} (
                {formatTime(detailItem.jam_mulai)} -{' '}
                {formatTime(detailItem.jam_selesai)} WIB)
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B7280]">Tujuan Peminjaman</p>
              <p className="text-[#1F2937] mt-0.5">{detailItem.tujuan}</p>
            </div>
            {detailItem.catatan_admin && (
              <div className="p-3 rounded-xl bg-[#FFF1F2] border border-[#FECACA]">
                <p className="text-xs font-semibold text-[#991B1B]">
                  Catatan Admin
                </p>
                <p className="text-sm text-[#1F2937] mt-0.5">
                  {detailItem.catatan_admin}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal Edit */}
      <Modal
        isOpen={Boolean(editItem)}
        onClose={() => setEditItem(null)}
        title="Edit Pengajuan Peminjaman"
        subtitle="Ubah jadwal atau tujuan peminjaman selama masih berstatus menunggu"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          {actionError && <ErrorMessage message={actionError} />}
          <Input
            label="Tanggal Peminjaman"
            type="date"
            min={today}
            value={editForm.tanggal_peminjaman}
            onChange={(e) =>
              setEditForm((prev) => ({
                ...prev,
                tanggal_peminjaman: e.target.value,
              }))
            }
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Jam Mulai"
              type="time"
              value={editForm.jam_mulai}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, jam_mulai: e.target.value }))
              }
              required
            />
            <Input
              label="Jam Selesai"
              type="time"
              value={editForm.jam_selesai}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, jam_selesai: e.target.value }))
              }
              required
            />
          </div>
          <Input
            label="Tujuan Peminjaman"
            value={editForm.tujuan}
            onChange={(e) =>
              setEditForm((prev) => ({ ...prev, tujuan: e.target.value }))
            }
            required
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditItem(null)}
            >
              Batal
            </Button>
            <Button type="submit" loading={actionLoading}>
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </Modal>

      {/* Konfirmasi Batalkan */}
      <ConfirmDialog
        isOpen={Boolean(cancelItem)}
        onClose={() => setCancelItem(null)}
        onConfirm={handleConfirmCancel}
        loading={actionLoading}
        title="Batalkan Peminjaman"
        message={
          cancelItem?.status === 'approved'
            ? `Peminjaman ${cancelItem?.room?.nama_ruangan} sudah disetujui. Pembatalan akan dikirim ke Admin untuk ditinjau. Lanjutkan?`
            : `Apakah Anda yakin ingin membatalkan pengajuan untuk ${cancelItem?.room?.nama_ruangan}?`
        }
        confirmText="Ya, Batalkan"
      />
    </div>
  );
}
