import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  ClipboardList,
  Clock,
  DoorOpen,
  Sparkles,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import Loading from '../../components/common/Loading';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card, { CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import { buildingService } from '../../services/buildingService';
import { roomService } from '../../services/roomService';
import { facilityService } from '../../services/facilityService';
import { bookingService } from '../../services/bookingService';
import { getErrorMessage } from '../../services/api';
import { formatDate, formatTime } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalBuildings: 0,
    totalRooms: 0,
    totalFacilities: 0,
    totalBookings: 0,
    pendingBookings: 0,
  });
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [buildings, rooms, facilities, allBookings] = await Promise.all([
        buildingService.getAll(),
        roomService.getAll(),
        facilityService.getAll(),
        bookingService.getAll(),
      ]);

      setBookings(allBookings);
      setStats({
        totalBuildings: buildings.length,
        totalRooms: rooms.length,
        totalFacilities: facilities.length,
        totalBookings: allBookings.length,
        pendingBookings: allBookings.filter((b) =>
          ['pending', 'cancellation_requested'].includes(b.status)
        ).length,
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat ringkasan dashboard admin.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const columns = [
    {
      key: 'user',
      label: 'Pemohon',
      render: (row) => (
        <span className="font-semibold text-[#1F2937]">
          {row.user?.nama || '-'}
        </span>
      ),
    },
    {
      key: 'room',
      label: 'Ruangan',
      render: (row) => (
        <div>
          <p className="font-medium text-[#1F2937]">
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
      label: 'Jadwal',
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
      label: 'Keperluan',
      render: (row) => (
        <p className="text-sm text-[#6B7280] max-w-xs truncate">{row.tujuan}</p>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge status={row.status} />,
    },
  ];

  if (loading) {
    return <Loading text="Memuat dashboard admin..." className="py-20" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Admin"
        description="Ringkasan data master gedung, ruangan, fasilitas, serta pengajuan peminjaman Fapertek UMY."
        action={
          <Link to="/admin/bookings">
            <Button icon={ClipboardList}>Kelola Pengajuan</Button>
          </Link>
        }
      />

      {error && <ErrorMessage message={error} onRetry={fetchDashboard} />}

      {/* Statistik Utama Admin */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard
          title="Total Gedung"
          value={stats.totalBuildings}
          subtitle="Area Fapertek"
          icon={Building2}
          accent="red"
        />
        <StatCard
          title="Total Ruangan"
          value={stats.totalRooms}
          subtitle="Kelas, Lab & Aula"
          icon={DoorOpen}
          accent="darkRed"
        />
        <StatCard
          title="Total Fasilitas"
          value={stats.totalFacilities}
          subtitle="Inventaris ruang"
          icon={Sparkles}
          accent="gray"
        />
        <StatCard
          title="Total Peminjaman"
          value={stats.totalBookings}
          subtitle="Semua pengajuan"
          icon={ClipboardList}
          accent="emerald"
        />
        <StatCard
          title="Menunggu Persetujuan"
          value={stats.pendingBookings}
          subtitle="Perlu ditindaklanjuti"
          icon={Clock}
          accent="amber"
        />
      </div>

      {/* Pengajuan Terbaru */}
      <Card>
        <CardHeader
          title="Pengajuan Peminjaman Terbaru"
          subtitle="Pantau dan tindak lanjuti permohonan peminjaman ruangan yang masuk"
          action={
            <Link
              to="/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:text-[#991B1B]"
            >
              Kelola Semua Peminjaman
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        />
        <Table
          columns={columns}
          data={bookings.slice(0, 6)}
          emptyTitle="Belum ada pengajuan"
          emptyDescription="Belum ada pengajuan peminjaman ruangan yang masuk."
        />
      </Card>
    </div>
  );
}
