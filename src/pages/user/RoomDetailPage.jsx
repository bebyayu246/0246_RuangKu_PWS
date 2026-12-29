import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  DoorOpen,
  PlusCircle,
  Users,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import Loading from '../../components/common/Loading';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card, { CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import { roomService } from '../../services/roomService';
import { scheduleService } from '../../services/scheduleService';
import { getErrorMessage } from '../../services/api';
import { formatDate, formatTime } from '../../utils/formatters';

export default function RoomDetailPage() {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [roomData, schedulesData] = await Promise.all([
        roomService.getById(id),
        scheduleService.getByRoom(id),
      ]);
      setRoom(roomData);
      setSchedules(schedulesData);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat detail ruangan.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  if (loading) {
    return <Loading text="Memuat detail ruangan..." className="py-20" />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchDetail} />;
  }

  if (!room) {
    return (
      <Card>
        <EmptyState
          icon={DoorOpen}
          title="Ruangan tidak ditemukan"
          description="Data ruangan yang Anda cari tidak tersedia atau telah dihapus."
          action={
            <Link to="/rooms">
              <Button variant="outline" icon={ArrowLeft}>
                Kembali ke Daftar Ruangan
              </Button>
            </Link>
          }
        />
      </Card>
    );
  }

  const scheduleColumns = [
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
      key: 'keterangan',
      label: 'Keterangan',
      render: (row) => row.keterangan || '-',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={room.nama_ruangan}
        description={room.building?.nama_gedung || '-'}
        badge={<Badge status={room.status} />}
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/rooms">
              <Button variant="outline" icon={ArrowLeft}>
                Kembali
              </Button>
            </Link>
            <Link to={`/bookings/create?roomId=${room.id}`}>
              <Button icon={PlusCircle} disabled={room.status !== 'tersedia'}>
                Ajukan Peminjaman
              </Button>
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 space-y-5">
          <CardHeader
            title="Informasi Ruangan"
            subtitle="Detail kapasitas, lokasi gedung, dan deskripsi ruangan"
          />

          <p className="text-sm text-[#6B7280] leading-relaxed">
            {room.deskripsi || 'Tidak ada deskripsi tambahan.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-[#FFF1F2]/70 border border-red-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white text-[#DC2626] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#6B7280]">Lokasi Gedung</p>
                <p className="text-sm font-semibold text-[#1F2937]">
                  {room.building?.nama_gedung || '-'}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FFF1F2]/70 border border-red-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white text-[#DC2626] flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#6B7280]">Kapasitas Maksimal</p>
                <p className="text-sm font-semibold text-[#1F2937]">
                  {room.kapasitas} Orang
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Fasilitas Tersedia"
            subtitle="Perlengkapan di dalam ruangan"
          />
          {room.facilities?.length > 0 ? (
            <ul className="space-y-2.5">
              {room.facilities.map((facility) => (
                <li
                  key={facility.id}
                  className="flex items-center gap-2.5 text-sm text-[#1F2937] p-2.5 rounded-xl bg-[#FFF1F2]/50"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0" />
                  <span>{facility.nama_fasilitas}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#6B7280]">
              Belum ada data fasilitas untuk ruangan ini.
            </p>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Jadwal Ruangan"
          subtitle="Jadwal yang sudah terdaftar pada ruangan ini"
          action={<CalendarClock className="w-5 h-5 text-[#DC2626]" />}
        />
        <Table
          columns={scheduleColumns}
          data={schedules}
          emptyTitle="Tidak ada jadwal terdaftar"
          emptyDescription="Belum ada jadwal kegiatan yang terdaftar untuk ruangan ini."
        />
      </Card>
    </div>
  );
}
