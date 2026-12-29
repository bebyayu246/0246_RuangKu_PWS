import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, DoorOpen, MapPin } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import Loading from '../../components/common/Loading';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card from '../../components/ui/Card';
import SearchBar from '../../components/ui/SearchBar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { buildingService } from '../../services/buildingService';
import { getErrorMessage } from '../../services/api';

export default function BuildingsPage() {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchBuildings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await buildingService.getAll();
      setBuildings(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat daftar gedung.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBuildings();
  }, [fetchBuildings]);

  const filteredBuildings = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return buildings;
    return buildings.filter(
      (b) =>
        b.nama_gedung?.toLowerCase().includes(keyword) ||
        b.lokasi?.toLowerCase().includes(keyword) ||
        b.deskripsi?.toLowerCase().includes(keyword)
    );
  }, [buildings, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daftar Gedung"
        description="Jelajahi gedung yang tersedia untuk peminjaman ruangan di Fapertek UMY."
        badge={<Badge variant="primary">{buildings.length} Gedung</Badge>}
      />

      <Card padding="p-4">
        <div className="max-w-md">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Cari nama gedung atau lokasi..."
          />
        </div>
      </Card>

      {error && <ErrorMessage message={error} onRetry={fetchBuildings} />}

      {loading ? (
        <Loading text="Memuat data gedung..." className="py-16" />
      ) : filteredBuildings.length === 0 ? (
        <Card>
          <EmptyState
            icon={Building2}
            title="Gedung tidak ditemukan"
            description="Coba gunakan kata kunci pencarian yang lain."
            action={
              search && (
                <Button variant="outline" onClick={() => setSearch('')}>
                  Reset Pencarian
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredBuildings.map((building) => (
            <Card key={building.id} hover className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#FFF1F2] text-[#DC2626] flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                </div>

                <h3 className="mt-4 text-lg font-bold text-[#1F2937]">
                  {building.nama_gedung}
                </h3>

                <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#6B7280]">
                  <MapPin className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                  <span>{building.lokasi || '-'}</span>
                </div>

                <p className="mt-3 text-sm text-[#6B7280] leading-relaxed">
                  {building.deskripsi || 'Tidak ada deskripsi.'}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 flex justify-end">
                <Link to={`/rooms?buildingId=${building.id}`}>
                  <Button variant="secondary" size="sm" icon={DoorOpen}>
                    Lihat Ruangan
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
