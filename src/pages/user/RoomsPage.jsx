import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Building2, DoorOpen, Eye, Users } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import Loading from '../../components/common/Loading';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card from '../../components/ui/Card';
import SearchBar from '../../components/ui/SearchBar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { roomService } from '../../services/roomService';
import { buildingService } from '../../services/buildingService';
import { getErrorMessage } from '../../services/api';

export default function RoomsPage() {
  const [searchParams] = useSearchParams();
  const initialBuildingId = searchParams.get('buildingId') || 'all';

  const [rooms, setRooms] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedBuildingId, setSelectedBuildingId] = useState(initialBuildingId);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [roomsData, buildingsData] = await Promise.all([
        roomService.getAll(),
        buildingService.getAll(),
      ]);
      setRooms(roomsData);
      setBuildings(buildingsData);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat daftar ruangan.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredRooms = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return rooms.filter((room) => {
      const matchesBuilding =
        selectedBuildingId === 'all' ||
        String(room.building_id) === String(selectedBuildingId);
      const matchesSearch =
        !keyword ||
        room.nama_ruangan?.toLowerCase().includes(keyword) ||
        room.building?.nama_gedung?.toLowerCase().includes(keyword) ||
        room.facilities?.some((f) =>
          f.nama_fasilitas?.toLowerCase().includes(keyword)
        );
      return matchesBuilding && matchesSearch;
    });
  }, [rooms, search, selectedBuildingId]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daftar Ruangan"
        description="Temukan ruangan sesuai kapasitas, gedung, dan fasilitas yang dibutuhkan."
        badge={<Badge variant="primary">{filteredRooms.length} Ruangan</Badge>}
      />

      <Card padding="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Cari nama ruangan, gedung, atau fasilitas..."
            />
          </div>
          <div>
            <select
              value={selectedBuildingId}
              onChange={(e) => setSelectedBuildingId(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:border-[#DC2626] focus:ring-4 focus:ring-[#FECACA]/70"
              aria-label="Filter berdasarkan gedung"
            >
              <option value="all">Semua Gedung</option>
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nama_gedung}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {error && <ErrorMessage message={error} onRetry={fetchData} />}

      {loading ? (
        <Loading text="Memuat daftar ruangan..." className="py-16" />
      ) : filteredRooms.length === 0 ? (
        <Card>
          <EmptyState
            icon={DoorOpen}
            title="Ruangan tidak ditemukan"
            description="Tidak ada ruangan yang cocok dengan pencarian atau filter gedung Anda."
            action={
              (search || selectedBuildingId !== 'all') && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch('');
                    setSelectedBuildingId('all');
                  }}
                >
                  Reset Filter
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredRooms.map((room) => (
            <Card key={room.id} hover className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF1F2] text-[#DC2626] flex items-center justify-center shrink-0">
                    <DoorOpen className="w-5 h-5" />
                  </div>
                  <Badge status={room.status} />
                </div>

                <h3 className="mt-4 text-base font-bold text-[#1F2937]">
                  {room.nama_ruangan}
                </h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B7280]">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-[#DC2626]" />
                    {room.building?.nama_gedung || '-'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#DC2626]" />
                    {room.kapasitas} orang
                  </span>
                </div>

                {room.facilities?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {room.facilities.map((facility) => (
                      <span
                        key={facility.id}
                        className="px-2.5 py-1 rounded-lg bg-[#FFF1F2] text-[#991B1B] text-[11px] font-medium"
                      >
                        {facility.nama_fasilitas}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100">
                <Link to={`/rooms/${room.id}`} className="w-full">
                  <Button variant="outline" size="sm" fullWidth icon={Eye}>
                    Lihat Detail
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
