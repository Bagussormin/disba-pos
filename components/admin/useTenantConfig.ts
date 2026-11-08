import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

/**
 * Konfigurasi outlet yang dibaca dari tabel `tenants`.
 *
 * ATURAN KOMPATIBILITAS (penting untuk outlet lama):
 *  - Outlet yang dibuat lewat sistem preset punya features.provisioned === true.
 *    Hanya outlet ini yang menu/fiturnya disaring berdasarkan jenis usaha.
 *  - Outlet lama (BINSARMA_WINE dan lainnya) TIDAK punya penanda itu,
 *    sehingga isEnabled() selalu true dan tampilan tetap seperti sekarang.
 */
export interface TenantConfig {
  tenantType: string | null;
  provisioned: boolean;
  features: Record<string, any>;
}

const EMPTY_CONFIG: TenantConfig = {
  tenantType: null,
  provisioned: false,
  features: {},
};

const cacheKey = (tenantId: string) => `disba_tenant_config_${tenantId}`;

const readCache = (tenantId: string): TenantConfig => {
  if (!tenantId) return EMPTY_CONFIG;
  try {
    const raw = localStorage.getItem(cacheKey(tenantId));
    return raw ? { ...EMPTY_CONFIG, ...JSON.parse(raw) } : EMPTY_CONFIG;
  } catch {
    return EMPTY_CONFIG;
  }
};

export function useTenantConfig() {
  const tenantId =
    typeof window !== "undefined"
      ? (localStorage.getItem("tenant_id") || "").trim()
      : "";

  const [config, setConfig] = useState<TenantConfig>(() => readCache(tenantId));

  useEffect(() => {
    if (!tenantId) return;

    let cancelled = false;

    const load = async () => {
      const { data, error } = await supabase
        .from("tenants")
        .select("tenant_type, features")
        .eq("tenant_id", tenantId)
        .maybeSingle();

      if (cancelled || error || !data) return;

      const features = (data.features || {}) as Record<string, any>;
      const next: TenantConfig = {
        tenantType: data.tenant_type || null,
        provisioned: features.provisioned === true,
        features,
      };

      setConfig(next);
      try {
        localStorage.setItem(cacheKey(tenantId), JSON.stringify(next));
      } catch {
        /* cache bersifat opsional */
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [tenantId]);

  /** true jika fitur boleh ditampilkan. Tanpa nama fitur = selalu tampil. */
  const isEnabled = (feature?: string): boolean => {
    if (!feature) return true;
    if (!config.provisioned) return true; // outlet lama: tidak disaring
    return config.features?.[feature] === true;
  };

  return { ...config, isEnabled };
}
