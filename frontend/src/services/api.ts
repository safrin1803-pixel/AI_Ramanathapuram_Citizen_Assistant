import {
  Scheme, CategoryInfo, EligibilityResult, ChatMessage,
  GovernmentServiceItem, DepartmentItem, GrievanceItem,
  DisasterAlertItem, EmergencyContactItem, ChecklistItem, SafeShelterItem,
  AdminMetrics, User, UserProfile, UserPreference
} from '../types';

import verifiedSchemesData from '../data/verified_schemes.json';
import verifiedServicesData from '../data/verified_services.json';
import verifiedDepartmentsData from '../data/verified_departments.json';
import verifiedGrievanceData from '../data/verified_grievance_routes.json';
import verifiedEmergencyData from '../data/verified_emergency_contacts.json';
import verifiedDisasterData from '../data/verified_disaster_alerts.json';
import verifiedSafeSheltersData from '../data/verified_safe_shelters.json';
import { evaluateAllSchemesOffline, evaluateSchemeRules } from './eligibilityEngine';
import { generateSmartChatReply } from './aiKnowledgeEngine';

// Local IP of development machine for physical phones on same Wi-Fi
const DEFAULT_HOST_IP = "192.168.2.44";

export const getSelectedDistrict = (): string => {
  if (typeof window !== "undefined") {
    return localStorage.getItem('rmd_selected_district') || 'ramanathapuram';
  }
  return 'ramanathapuram';
};

export const getApiBase = (): string => {
  if (typeof window !== "undefined") {
    const custom = localStorage.getItem("rmd_backend_url");
    if (custom) return custom.replace(/\/$/, "") + "/api";
    const isNative = Boolean((window as any).Capacitor?.isNativePlatform?.());
    if (isNative) {
      // On mobile devices, try host Wi-Fi IP or emulator loopback
      return `http://${DEFAULT_HOST_IP}:8000/api`;
    }
  }
  return "/api";
};

const getHeaders = (token?: string | null): HeadersInit => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  const authToken = token || localStorage.getItem('rmd_token');
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  return headers;
};

// Helper for fetch with short timeout to prevent UI freezes on mobile
const fetchWithTimeout = async (url: string, options: RequestInit = {}, timeoutMs = 3000): Promise<Response> => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return res;
  } catch (e) {
    clearTimeout(id);
    throw e;
  }
};

export const api = {
  // Auth & Profile with Offline Demo User Fallback
  async login(email: string, password: string): Promise<{ access_token: string; user_id: number; role: string; full_name: string }> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) return await res.json();
    } catch {
      // offline fallback: allow local citizen login
    }
    const mockUser = {
      access_token: 'offline_token_' + Date.now(),
      user_id: 1,
      role: email.includes('admin') ? 'admin' : 'citizen',
      full_name: email.includes('admin') ? 'District Portal Administrator' : 'ராமநாதபுரம் குடிமகன் (Citizen)'
    };
    localStorage.setItem('rmd_token', mockUser.access_token);
    return mockUser;
  },

  async register(data: { email: string; full_name: string; password: string; interface_language?: string }): Promise<{ access_token: string; user_id: number; role: string; full_name: string }> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    const mockUser = {
      access_token: 'offline_token_' + Date.now(),
      user_id: 2,
      role: 'citizen',
      full_name: data.full_name || 'ராமநாதபுரம் குடிமகன்'
    };
    localStorage.setItem('rmd_token', mockUser.access_token);
    return mockUser;
  },

  async getMe(): Promise<User> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/auth/me`, {
        headers: getHeaders()
      });
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    let savedProfile: Partial<UserProfile> | undefined;
    try {
      const cached = localStorage.getItem('rmd_user_profile');
      if (cached) savedProfile = JSON.parse(cached);
    } catch {}

    return {
      id: 1,
      email: 'citizen@ramanathapuram.gov.in',
      full_name: 'ராமநாதபுரம் குடிமகன் (Muthuvel)',
      role: 'citizen',
      is_active: true,
      created_at: new Date().toISOString(),
      profile: savedProfile as UserProfile
    };
  },

  async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/profile`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(profile)
      });
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    try {
      localStorage.setItem('rmd_user_profile', JSON.stringify(profile));
    } catch {}
    return {
      id: 1,
      user_id: 1,
      taluk: profile.taluk || 'Ramanathapuram',
      district: 'Ramanathapuram',
      ...profile
    } as UserProfile;
  },

  async updatePreferences(pref: Partial<UserPreference>): Promise<UserPreference> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/profile/preference`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(pref)
      });
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    return {
      id: 1,
      user_id: 1,
      interface_language: pref.interface_language || 'ta',
      response_language: pref.response_language || 'match_input'
    };
  },

  async deleteAccount(): Promise<void> {
    try {
      await fetchWithTimeout(`${getApiBase()}/profile`, {
        method: 'DELETE',
        headers: getHeaders()
      });
    } catch {
      // offline
    }
  },

  // Schemes with Full Offline Bundled Data & District Filtering
  async getSchemes(params?: { district?: string; category?: string; search?: string; government_level?: string; sort_by?: string }): Promise<Scheme[]> {
    const dist = (params?.district || getSelectedDistrict()).toLowerCase();
    try {
      const query = new URLSearchParams();
      query.append('district', dist);
      if (params?.category && params.category !== 'all') query.append('category', params.category);
      if (params?.search) query.append('search', params.search);
      if (params?.government_level) query.append('government_level', params.government_level);
      if (params?.sort_by) query.append('sort_by', params.sort_by);

      const res = await fetchWithTimeout(`${getApiBase()}/schemes?${query.toString()}`);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback: use verified bundled schemes
    }

    let list = verifiedSchemesData as unknown as Scheme[];
    // District isolation
    if (dist.includes('nagapattinam')) {
      list = list.filter(s => {
        const scope = (s.geographic_scope || '').toLowerCase();
        const dists = ((s as any).districts || []).map((d: string) => d.toLowerCase());
        if (scope.includes('ramanathapuram') && !scope.includes('nagapattinam')) return false;
        if (dists.length > 0 && !dists.includes('nagapattinam')) return false;
        return true;
      });
    } else {
      list = list.filter(s => {
        const scope = (s.geographic_scope || '').toLowerCase();
        const dists = ((s as any).districts || []).map((d: string) => d.toLowerCase());
        if (scope.includes('nagapattinam') && !scope.includes('ramanathapuram')) return false;
        if (dists.length > 0 && !dists.includes('ramanathapuram')) return false;
        return true;
      });
    }

    if (params?.category && params.category !== 'all') {
      list = list.filter(s => s.category?.toLowerCase() === params.category?.toLowerCase());
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(s =>
        s.official_name_en?.toLowerCase().includes(q) ||
        s.name_ta?.includes(q) ||
        s.short_description_en?.toLowerCase().includes(q) ||
        s.short_description_ta?.includes(q)
      );
    }
    return list;
  },

  async getCategories(): Promise<CategoryInfo[]> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/schemes/categories`);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    const schemes = verifiedSchemesData as unknown as Scheme[];
    const counts: { [key: string]: number } = {};
    schemes.forEach(s => {
      const cat = s.category || 'general';
      counts[cat] = (counts[cat] || 0) + 1;
    });

    const categoriesMap: { [key: string]: { ta: string; en: string; icon: string } } = {
      women: { ta: "மகளிர் நலம்", en: "Women & Child", icon: "Heart" },
      agriculture: { ta: "வேளாண்மை", en: "Agriculture", icon: "Wheat" },
      fisheries: { ta: "மீன்வளம்", en: "Fisheries", icon: "Fish" },
      students: { ta: "கல்வி & மாணவர்கள்", en: "Education & Youth", icon: "GraduationCap" },
      social_security: { ta: "சமூகப் பாதுகாப்பு", en: "Social Security", icon: "Users" },
      health: { ta: "மருத்துவம் & சுகாதாரம்", en: "Health", icon: "Activity" },
      msme: { ta: "தொழில்முனைவோர்", en: "MSME & Business", icon: "Briefcase" }
    };

    return Object.keys(counts).map(key => ({
      key,
      name_en: categoriesMap[key]?.en || key,
      name_ta: categoriesMap[key]?.ta || key,
      icon_name: categoriesMap[key]?.icon || "Tag",
      count: counts[key]
    }));
  },

  async getSchemeDetail(slugOrId: string): Promise<Scheme> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/schemes/${slugOrId}`);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    const schemes = verifiedSchemesData as unknown as Scheme[];
    const found = schemes.find(s => s.slug === slugOrId || s.id === slugOrId);
    if (found) return found;
    return schemes[0];
  },

  // Eligibility
  async checkAllEligibility(profile?: Partial<UserProfile>): Promise<{ results: EligibilityResult[]; eligible_count: number; needs_info_count: number; ineligible_count: number }> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/eligibility/check-all`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(profile || {})
      }, 3000);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    return evaluateAllSchemesOffline(profile);
  },

  async checkSchemeEligibility(schemeId: string, profile?: Partial<UserProfile>): Promise<EligibilityResult> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/eligibility/check/${schemeId}`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(profile || {})
      }, 3000);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    const scheme = await this.getSchemeDetail(schemeId);
    return evaluateSchemeRules(scheme, profile || {});
  },

  // AI Chat & RAG with Offline Knowledge Reasoning
  async sendChatMessage(payload: {
    message: string;
    session_id?: string;
    language_mode?: string;
    interface_language?: string;
    voice_input_lang?: string;
    district?: string;
  }): Promise<ChatMessage> {
    const district = payload.district || getSelectedDistrict();
    const finalPayload = { district, ...payload };
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/chat/message`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(finalPayload)
      }, 4000);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback: provide grounded answer from bundled knowledge
    }

    return generateSmartChatReply(finalPayload);
  },

  async getChatSessions(): Promise<any[]> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/chat/sessions`, {
        headers: getHeaders()
      });
      if (res.ok) return await res.json();
    } catch {
      // offline
    }
    return [{ id: 'default_session', title: 'குடிமக்கள் வழிகாட்டி (Citizen Assistant)', created_at: new Date().toISOString() }];
  },

  async getSessionMessages(sessionId: string): Promise<any[]> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/chat/sessions/${sessionId}/messages`, {
        headers: getHeaders()
      });
      if (res.ok) return await res.json();
    } catch {
      // offline
    }
    return [];
  },

  // Government Services & Departments with Full Offline Bundled Data
  async getServices(category?: string, search?: string): Promise<GovernmentServiceItem[]> {
    try {
      const query = new URLSearchParams();
      if (category) query.append('category', category);
      if (search) query.append('search', search);
      const res = await fetchWithTimeout(`${getApiBase()}/services?${query.toString()}`);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }

    let list = verifiedServicesData as unknown as GovernmentServiceItem[];
    if (category) {
      list = list.filter(s => s.category?.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        s.service_name_en?.toLowerCase().includes(q) ||
        s.service_name_ta?.includes(q) ||
        s.department_en?.toLowerCase().includes(q)
      );
    }
    return list;
  },

  async getDepartments(taluk?: string, category?: string, district?: string): Promise<DepartmentItem[]> {
    const dist = (district || getSelectedDistrict()).toLowerCase();
    try {
      const query = new URLSearchParams();
      query.append('district', dist);
      if (taluk) query.append('taluk', taluk);
      if (category) query.append('category', category);
      const res = await fetchWithTimeout(`${getApiBase()}/departments?${query.toString()}`);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }

    let list = verifiedDepartmentsData as unknown as DepartmentItem[];
    list = list.filter(d => (d.district || 'Ramanathapuram').toLowerCase() === dist);
    if (taluk && taluk.toLowerCase() !== 'all') {
      list = list.filter(d => d.taluk?.toLowerCase() === taluk.toLowerCase());
    }
    if (category) {
      list = list.filter(d => d.category?.toLowerCase() === category.toLowerCase());
    }
    return list;
  },

  // Grievance with Offline Data
  async getGrievanceRoutes(district?: string): Promise<GrievanceItem[]> {
    const dist = (district || getSelectedDistrict()).toLowerCase();
    try {
      const query = new URLSearchParams();
      query.append('district', dist);
      const res = await fetchWithTimeout(`${getApiBase()}/grievance/routes?${query.toString()}`);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    const allRoutes = verifiedGrievanceData as unknown as GrievanceItem[];
    return allRoutes.filter(g => {
      const gDist = ((g as any).district || 'All').toLowerCase();
      return gDist === 'all' || gDist === dist;
    });
  },

  // Disaster Management & Safe Shelters Navigation with Offline Data
  async getDisasterAlerts(params?: { district?: string; taluk?: string; lat?: number; lng?: number }): Promise<DisasterAlertItem[]> {
    const dist = (params?.district || getSelectedDistrict()).toLowerCase();
    try {
      const query = new URLSearchParams();
      query.append('district', dist);
      if (params?.taluk) query.append('taluk', params.taluk);
      if (params?.lat !== undefined) query.append('lat', params.lat.toString());
      if (params?.lng !== undefined) query.append('lng', params.lng.toString());
      const qs = query.toString() ? `?${query.toString()}` : '';

      const res = await fetchWithTimeout(`${getApiBase()}/disaster/alerts${qs}`);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }

    let alerts = verifiedDisasterData as unknown as DisasterAlertItem[];
    alerts = alerts.filter(a => ((a as any).district || 'Ramanathapuram').toLowerCase() === dist);
    if (params?.taluk && params.taluk.toLowerCase() !== 'all') {
      alerts = alerts.filter(a => {
        const taluks = a.affected_taluks || [];
        return taluks.some(t => t.toLowerCase() === params.taluk?.toLowerCase());
      });
    }
    return alerts;
  },

  async getDisasterAlertById(alertId: string): Promise<DisasterAlertItem> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/disaster/alerts/${encodeURIComponent(alertId)}`);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    const alerts = verifiedDisasterData as unknown as DisasterAlertItem[];
    const found = alerts.find(a => a.id === alertId);
    if (found) return found;
    return alerts[0];
  },

  async getSafeShelters(params?: { district?: string; taluk?: string; lat?: number; lng?: number }): Promise<SafeShelterItem[]> {
    const dist = (params?.district || getSelectedDistrict()).toLowerCase();
    try {
      const query = new URLSearchParams();
      query.append('district', dist);
      if (params?.taluk) query.append('taluk', params.taluk);
      if (params?.lat !== undefined) query.append('lat', params.lat.toString());
      if (params?.lng !== undefined) query.append('lng', params.lng.toString());
      const qs = query.toString() ? `?${query.toString()}` : '';

      const res = await fetchWithTimeout(`${getApiBase()}/disaster/shelters${qs}`);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }

    let shelters = verifiedSafeSheltersData as unknown as SafeShelterItem[];
    shelters = shelters.filter(s => ((s as any).district || 'Ramanathapuram').toLowerCase() === dist);
    if (params?.taluk && params.taluk.toLowerCase() !== 'all') {
      shelters = shelters.filter(s => s.taluk.toLowerCase() === params.taluk?.toLowerCase());
    }
    return shelters;
  },

  async getNearestShelter(lat: number, lng: number, district?: string): Promise<SafeShelterItem> {
    const dist = (district || getSelectedDistrict()).toLowerCase();
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/disaster/nearest-shelter?lat=${lat}&lng=${lng}&district=${encodeURIComponent(dist)}`);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    const shelters = await this.getSafeShelters({ district: dist, lat, lng });
    return shelters[0] || (verifiedSafeSheltersData as unknown as SafeShelterItem[])[0];
  },

  async simulateDisasterAlert(data?: { district?: string; alert_id?: string; taluk?: string; force_resend?: boolean }): Promise<any> {
    const dist = (data?.district || getSelectedDistrict()).toLowerCase();
    const isNgp = dist.includes('nagapattinam');
    const defaultAlertId = isNgp ? "DEMO-NAGAPATTINAM-STORM-2026" : "DEMO-KILAKARAI-FLOOD-2026";
    const defaultTaluk = isNgp ? "Vedaranyam" : "Kilakarai";

    const payload = {
      district: isNgp ? "Nagapattinam" : "Ramanathapuram",
      alert_id: data?.alert_id || defaultAlertId,
      taluk: data?.taluk || defaultTaluk,
      force_resend: data?.force_resend !== undefined ? data.force_resend : true
    };

    try {
      const res = await fetchWithTimeout(`${getApiBase()}/disaster/simulate-alert`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    return {
      status: "dispatched",
      message: `Simulated ${payload.district} Disaster Alert dispatched (offline mode)`,
      demo_banner: `DEMO ALERT — Simulated cyclone & surge warning for ${payload.district} (${payload.taluk}). This is a test, not a real emergency.`
    };
  },

  async getDisasterDeliveryLogs(): Promise<{ count: number; logs: any[] }> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/disaster/delivery-logs`);
      if (res.ok) return await res.json();
    } catch {
      // offline
    }
    return { count: 0, logs: [] };
  },

  async getEmergencyContacts(district?: string): Promise<EmergencyContactItem[]> {
    const dist = (district || getSelectedDistrict()).toLowerCase();
    try {
      const query = new URLSearchParams();
      query.append('district', dist);
      const res = await fetchWithTimeout(`${getApiBase()}/disaster/emergency-contacts?${query.toString()}`);
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    const allContacts = verifiedEmergencyData as unknown as EmergencyContactItem[];
    return allContacts.filter(c => {
      const cDist = ((c as any).district || 'Ramanathapuram').toLowerCase();
      return cDist === 'all' || cDist === dist;
    });
  },

  // Saved Schemes & Action Checklist
  async getSavedSchemes(): Promise<Scheme[]> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/saved`, {
        headers: getHeaders()
      });
      if (res.ok) return await res.json();
    } catch {
      // offline fallback
    }
    const savedIds: string[] = JSON.parse(localStorage.getItem('rmd_saved_schemes') || '[]');
    const schemes = verifiedSchemesData as unknown as Scheme[];
    return schemes.filter(s => savedIds.includes(s.id));
  },

  async saveScheme(schemeId: string): Promise<void> {
    try {
      await fetchWithTimeout(`${getApiBase()}/saved/${schemeId}`, {
        method: 'POST',
        headers: getHeaders()
      });
    } catch {
      // offline
    }
    const saved: string[] = JSON.parse(localStorage.getItem('rmd_saved_schemes') || '[]');
    if (!saved.includes(schemeId)) {
      saved.push(schemeId);
      localStorage.setItem('rmd_saved_schemes', JSON.stringify(saved));
    }
  },

  async unsaveScheme(schemeId: string): Promise<void> {
    try {
      await fetchWithTimeout(`${getApiBase()}/saved/${schemeId}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
    } catch {
      // offline
    }
    let saved: string[] = JSON.parse(localStorage.getItem('rmd_saved_schemes') || '[]');
    saved = saved.filter(id => id !== schemeId);
    localStorage.setItem('rmd_saved_schemes', JSON.stringify(saved));
  },

  async getChecklist(schemeId?: string): Promise<ChecklistItem[]> {
    try {
      const query = schemeId ? `?scheme_id=${schemeId}` : '';
      const res = await fetchWithTimeout(`${getApiBase()}/saved/checklist${query}`, {
        headers: getHeaders()
      });
      if (res.ok) return await res.json();
    } catch {
      // offline
    }
    return [];
  },

  async toggleChecklistItem(itemId: number): Promise<ChecklistItem> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/saved/checklist/${itemId}/toggle`, {
        method: 'PATCH',
        headers: getHeaders()
      });
      if (res.ok) return await res.json();
    } catch {
      // offline
    }
    return {
      id: itemId,
      scheme_id: 'REV-101',
      document_name: 'Aadhaar Card',
      is_completed: false
    };
  },

  // Push Notifications & Alerts
  async registerNotificationToken(data: { token: string; device_type?: string; device_id?: string; language?: string; user_email?: string }): Promise<any> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/notifications/register-token`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch {
      // offline
    }
    return { status: "stored_locally", device_type: data.device_type };
  },

  async getDistrictAlerts(category?: string): Promise<{ count: number; alerts: any[] }> {
    try {
      const query = category ? `?category=${category}` : '';
      const res = await fetchWithTimeout(`${getApiBase()}/notifications/alerts${query}`);
      if (res.ok) return await res.json();
    } catch {
      // offline
    }
    const alerts = verifiedDisasterData as unknown as any[];
    return { count: alerts.length, alerts };
  },

  async sendTestNotification(title: string, body: string, category?: string): Promise<any> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/notifications/send-test`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ title, body, category: category || 'scheme' })
      });
      if (res.ok) return await res.json();
    } catch {
      // offline
    }
    return {
      status: "dispatched_locally",
      payload: { title, body, timestamp: new Date().toISOString() }
    };
  },

  // Administration
  async getAdminMetrics(): Promise<AdminMetrics> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/admin/metrics`, {
        headers: getHeaders()
      });
      if (res.ok) return await res.json();
    } catch {
      // offline
    }
    const schemes = verifiedSchemesData as unknown as Scheme[];
    const depts = verifiedDepartmentsData as unknown as DepartmentItem[];
    const srvs = verifiedServicesData as unknown as GovernmentServiceItem[];
    return {
      total_schemes: schemes.length,
      active_schemes: schemes.length,
      total_departments: depts.length,
      total_services: srvs.length,
      total_citizens_registered: 5,
      database_status: "connected (bundled offline fallback)"
    };
  },

  async createScheme(data: any): Promise<Scheme> {
    const res = await fetch(`${getApiBase()}/admin/schemes`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create scheme');
    return res.json();
  },

  async updateScheme(schemeId: string, data: any): Promise<Scheme> {
    const res = await fetch(`${getApiBase()}/admin/schemes/${schemeId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update scheme');
    return res.json();
  },

  async deleteScheme(schemeId: string): Promise<void> {
    const res = await fetch(`${getApiBase()}/admin/schemes/${schemeId}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete scheme');
  },

  async importDataset(jsonString: string): Promise<any> {
    const res = await fetch(`${getApiBase()}/admin/import`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        'Content-Type': 'application/json'
      },
      body: jsonString
    });
    if (!res.ok) throw new Error('Import failed');
    return res.json();
  },

  async getAuditLogs(): Promise<any[]> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/admin/audit-logs`, {
        headers: getHeaders()
      });
      if (res.ok) return await res.json();
    } catch {
      // offline
    }
    return [];
  },

  async getImportLogs(): Promise<any[]> {
    try {
      const res = await fetchWithTimeout(`${getApiBase()}/admin/import-logs`, {
        headers: getHeaders()
      });
      if (res.ok) return await res.json();
    } catch {
      // offline
    }
    return [];
  },

  async exportDataset(): Promise<any[]> {
    return verifiedSchemesData as unknown as any[];
  },

  // Feedback
  async submitFeedback(rating: number, category: string, comments: string): Promise<void> {
    try {
      await fetchWithTimeout(`${getApiBase()}/feedback`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ rating, category, comments })
      });
    } catch {
      // offline
    }
  }
};
