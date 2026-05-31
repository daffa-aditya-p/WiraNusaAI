/**
 * Province centroid coordinates (lat/lng) for positioning threat markers
 * on the real D3-geo projected map of Indonesia.
 *
 * The keys are normalized (uppercase, trimmed) province names that match
 * both the AI output and the GeoJSON `Propinsi` property.
 */

export interface ProvinceCoord {
  lat: number;
  lng: number;
  label: string;
}

export const PROVINCE_CENTROIDS: Record<string, ProvinceCoord> = {
  // Sumatra
  "ACEH": { lat: 4.695, lng: 96.749, label: "Aceh" },
  "SUMATERA UTARA": { lat: 2.116, lng: 99.545, label: "Sumatera Utara" },
  "SUMUT": { lat: 2.116, lng: 99.545, label: "Sumatera Utara" },
  "SUMATERA BARAT": { lat: -0.739, lng: 100.800, label: "Sumatera Barat" },
  "SUMBAR": { lat: -0.739, lng: 100.800, label: "Sumatera Barat" },
  "RIAU": { lat: 1.591, lng: 101.210, label: "Riau" },
  "JAMBI": { lat: -1.609, lng: 103.607, label: "Jambi" },
  "SUMATERA SELATAN": { lat: -3.319, lng: 103.914, label: "Sumatera Selatan" },
  "SUMSEL": { lat: -3.319, lng: 103.914, label: "Sumatera Selatan" },
  "BENGKULU": { lat: -3.793, lng: 102.259, label: "Bengkulu" },
  "LAMPUNG": { lat: -4.558, lng: 105.406, label: "Lampung" },
  "BANGKA BELITUNG": { lat: -2.741, lng: 106.440, label: "Bangka Belitung" },
  "KEPULAUAN RIAU": { lat: 3.945, lng: 108.142, label: "Kepulauan Riau" },
  "KEPRI": { lat: 3.945, lng: 108.142, label: "Kepulauan Riau" },
  "KEP. RIAU": { lat: 3.945, lng: 108.142, label: "Kepulauan Riau" },
  "KEPULAUAN BANGKA BELITUNG": { lat: -2.741, lng: 106.440, label: "Bangka Belitung" },

  // Jawa
  "DKI JAKARTA": { lat: -6.208, lng: 106.845, label: "DKI Jakarta" },
  "JAKARTA": { lat: -6.208, lng: 106.845, label: "DKI Jakarta" },
  "JAWA BARAT": { lat: -6.889, lng: 107.612, label: "Jawa Barat" },
  "JABAR": { lat: -6.889, lng: 107.612, label: "Jawa Barat" },
  "JAWA TENGAH": { lat: -7.150, lng: 110.140, label: "Jawa Tengah" },
  "JATENG": { lat: -7.150, lng: 110.140, label: "Jawa Tengah" },
  "DAERAH ISTIMEWA YOGYAKARTA": { lat: -7.797, lng: 110.370, label: "DI Yogyakarta" },
  "DI YOGYAKARTA": { lat: -7.797, lng: 110.370, label: "DI Yogyakarta" },
  "YOGYAKARTA": { lat: -7.797, lng: 110.370, label: "DI Yogyakarta" },
  "DIY": { lat: -7.797, lng: 110.370, label: "DI Yogyakarta" },
  "JAWA TIMUR": { lat: -7.536, lng: 112.238, label: "Jawa Timur" },
  "JATIM": { lat: -7.536, lng: 112.238, label: "Jawa Timur" },
  "BANTEN": { lat: -6.405, lng: 106.064, label: "Banten" },
  "PROBANTEN": { lat: -6.405, lng: 106.064, label: "Banten" },

  // Bali & Nusa Tenggara
  "BALI": { lat: -8.409, lng: 115.188, label: "Bali" },
  "NUSA TENGGARA BARAT": { lat: -8.652, lng: 117.361, label: "NTB" },
  "NTB": { lat: -8.652, lng: 117.361, label: "NTB" },
  "NUSA TENGGARA TIMUR": { lat: -8.657, lng: 121.079, label: "NTT" },
  "NTT": { lat: -8.657, lng: 121.079, label: "NTT" },
  "NUSATENGGARA BARAT": { lat: -8.652, lng: 117.361, label: "NTB" },
  "NUSATENGGARA TIMUR": { lat: -8.657, lng: 121.079, label: "NTT" },

  // Kalimantan
  "KALIMANTAN BARAT": { lat: -0.278, lng: 111.475, label: "Kalimantan Barat" },
  "KALBAR": { lat: -0.278, lng: 111.475, label: "Kalimantan Barat" },
  "KALIMANTAN TENGAH": { lat: -1.681, lng: 113.382, label: "Kalimantan Tengah" },
  "KALTENG": { lat: -1.681, lng: 113.382, label: "Kalimantan Tengah" },
  "KALIMANTAN SELATAN": { lat: -3.091, lng: 115.283, label: "Kalimantan Selatan" },
  "KALSEL": { lat: -3.091, lng: 115.283, label: "Kalimantan Selatan" },
  "KALIMANTAN TIMUR": { lat: 1.280, lng: 116.286, label: "Kalimantan Timur" },
  "KALTIM": { lat: 1.280, lng: 116.286, label: "Kalimantan Timur" },
  "KALIMANTAN UTARA": { lat: 3.073, lng: 116.041, label: "Kalimantan Utara" },
  "KALTARA": { lat: 3.073, lng: 116.041, label: "Kalimantan Utara" },

  // Sulawesi
  "SULAWESI UTARA": { lat: 0.624, lng: 124.897, label: "Sulawesi Utara" },
  "SULUT": { lat: 0.624, lng: 124.897, label: "Sulawesi Utara" },
  "SULAWESI TENGAH": { lat: -1.430, lng: 121.445, label: "Sulawesi Tengah" },
  "SULTENG": { lat: -1.430, lng: 121.445, label: "Sulawesi Tengah" },
  "SULAWESI SELATAN": { lat: -3.668, lng: 119.974, label: "Sulawesi Selatan" },
  "SULSEL": { lat: -3.668, lng: 119.974, label: "Sulawesi Selatan" },
  "SULAWESI TENGGARA": { lat: -4.145, lng: 122.174, label: "Sulawesi Tenggara" },
  "SULTRA": { lat: -4.145, lng: 122.174, label: "Sulawesi Tenggara" },
  "GORONTALO": { lat: 0.545, lng: 122.447, label: "Gorontalo" },
  "SULAWESI BARAT": { lat: -2.844, lng: 119.232, label: "Sulawesi Barat" },
  "SULBAR": { lat: -2.844, lng: 119.232, label: "Sulawesi Barat" },

  // Maluku
  "MALUKU": { lat: -3.239, lng: 130.145, label: "Maluku" },
  "MALUKU UTARA": { lat: 1.569, lng: 127.808, label: "Maluku Utara" },
  "MALUT": { lat: 1.569, lng: 127.808, label: "Maluku Utara" },

  // Papua
  "PAPUA": { lat: -4.269, lng: 138.080, label: "Papua" },
  "PAPUA BARAT": { lat: -1.336, lng: 133.174, label: "Papua Barat" },
  "IRIAN JAYA TIMUR": { lat: -4.269, lng: 138.080, label: "Papua" },
  "IRIAN JAYA BARAT": { lat: -1.336, lng: 133.174, label: "Papua Barat" },
  "PAPUA SELATAN": { lat: -6.500, lng: 139.500, label: "Papua Selatan" },
  "PAPUA TENGAH": { lat: -3.800, lng: 136.500, label: "Papua Tengah" },
  "PAPUA PEGUNUNGAN": { lat: -4.100, lng: 138.900, label: "Papua Pegunungan" },
  "PAPUA BARAT DAYA": { lat: -1.800, lng: 132.000, label: "Papua Barat Daya" },
};

/**
 * Fuzzy match a region name to a province centroid.
 * Falls back to geographic center of Indonesia if no match found.
 */
export function findProvinceCentroid(regionName: string): ProvinceCoord {
  const normalized = regionName.trim().toUpperCase();

  // Direct match
  if (PROVINCE_CENTROIDS[normalized]) {
    return PROVINCE_CENTROIDS[normalized];
  }

  // Partial match — check if input contains a known province name
  for (const [key, value] of Object.entries(PROVINCE_CENTROIDS)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return value;
    }
  }

  // Fallback: center of Indonesia
  return { lat: -2.5, lng: 118.0, label: regionName };
}
// EOF
