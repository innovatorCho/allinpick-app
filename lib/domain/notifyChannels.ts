import { getSettingsByPrefix, setSetting } from "./settings";

/**
 * Which ways users get price alerts, chosen by an admin at
 * /admin/notifications ("알림 받는 방식"). The in-app list (🔔) is always on;
 * these are the copies sent outside the site.
 *
 * Each switch resolves: admin-saved value → env var ("true"/"false") → on.
 * SMS is listed so admins see it coming, but stays off until it is built.
 */
export type NotifyChannel = "kakao" | "push" | "sms";

export interface NotifyChannelField {
  key: NotifyChannel;
  label: string;
  help: string;
  env: string;
  /** False: shown greyed out as "준비 중", can't be turned on. */
  available: boolean;
}

export const NOTIFY_CHANNEL_FIELDS: NotifyChannelField[] = [
  {
    key: "kakao",
    label: "카카오톡 (나에게 보내기)",
    help: "카카오로 로그인한 사용자에게 카카오톡으로 보내요. 끄면 즉시 알림, 묶음 알림, 하루 요약이 모두 멈춰요.",
    env: "NOTIFY_KAKAO_ENABLED",
    available: true,
  },
  {
    key: "push",
    label: "기기 알림 (웹 푸시)",
    help: "'이 기기에서 알림 받기'를 켠 휴대폰·PC로 보내요. 끄면 발송이 멈추고, 내 관심상품의 알림 켜기 버튼도 숨겨져요.",
    env: "NOTIFY_PUSH_ENABLED",
    available: true,
  },
  {
    key: "sms",
    label: "문자 (SMS)",
    help: "준비 중이에요. 발송업체 가입·광고성 문자 기준 검토 후 개발할 예정이에요.",
    env: "NOTIFY_SMS_ENABLED",
    available: false,
  },
];

export type NotifyChannelSource = "admin" | "env" | "default";

export interface NotifyChannels {
  enabled: Record<NotifyChannel, boolean>;
  sources: Record<NotifyChannel, NotifyChannelSource>;
}

const DB_PREFIX = "notify.channel.";

function parseFlag(raw: string | undefined | null): boolean | null {
  const v = raw?.trim().toLowerCase();
  if (v === "true" || v === "on" || v === "1") return true;
  if (v === "false" || v === "off" || v === "0") return false;
  return null;
}

/**
 * Never throws: if the settings can't be read, alerts keep going out on the
 * env/default switches rather than silently stopping.
 */
export async function getNotifyChannels(): Promise<NotifyChannels> {
  let saved = new Map<string, string>();
  try {
    saved = await getSettingsByPrefix(DB_PREFIX);
  } catch (err) {
    console.error("[notify-channels] 저장된 설정을 불러오지 못해 환경변수/기본값을 사용합니다:", err);
  }
  const enabled = {} as Record<NotifyChannel, boolean>;
  const sources = {} as Record<NotifyChannel, NotifyChannelSource>;
  for (const field of NOTIFY_CHANNEL_FIELDS) {
    const fromDb = parseFlag(saved.get(DB_PREFIX + field.key));
    const fromEnv = parseFlag(process.env[field.env]);
    sources[field.key] = fromDb != null ? "admin" : fromEnv != null ? "env" : "default";
    enabled[field.key] = field.available && (fromDb ?? fromEnv ?? true);
  }
  return { enabled, sources };
}

export async function saveNotifyChannels(input: Partial<Record<NotifyChannel, boolean>>): Promise<void> {
  for (const field of NOTIFY_CHANNEL_FIELDS) {
    if (!field.available) continue;
    const value = input[field.key];
    if (value == null) continue;
    await setSetting(DB_PREFIX + field.key, value ? "true" : "false");
  }
}
