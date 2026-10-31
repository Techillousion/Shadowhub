import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { QUESTS, SPIN_COST, LOCKED_POOL, DEFAULT_OWNED, DEFAULT_EQUIPPED } from '@/lib/economy';

export default function useEconomy(stats = {}) {
  const { user, checkUserAuth } = useAuth();
  const u = user || {};
  const tokens = u.tokens || 0;
  const owned = u.owned_cosmetics?.length ? u.owned_cosmetics : DEFAULT_OWNED;
  const equipped = u.equipped?.accent ? u.equipped : DEFAULT_EQUIPPED;
  const unlocked = u.unlocked_games || [];
  const claimed = u.claimed_quests || [];

  const persist = async (changes) => {
    await base44.auth.updateMe(changes);
    await checkUserAuth();
  };

  const questState = QUESTS.map((q) => {
    const value = stats[q.stat] ?? 0;
    return { ...q, value, done: value >= q.target, claimed: claimed.includes(q.id) };
  });

  const claimQuest = async (q) => {
    if (claimed.includes(q.id) || (stats[q.stat] ?? 0) < q.target) return false;
    await persist({ tokens: tokens + q.reward, claimed_quests: [...claimed, q.id] });
    return true;
  };

  const buyCosmetic = async (c) => {
    if (owned.includes(c.id) || tokens < c.cost) return false;
    const changes = { tokens: tokens - c.cost, owned_cosmetics: [...owned, c.id] };
    if (c.type === 'accent') changes.equipped = { ...equipped, accent: c.id };
    await persist(changes);
    return true;
  };

  const equip = async (key, id) => {
    if (!owned.includes(id)) return false;
    await persist({ equipped: { ...equipped, [key]: id } });
    return true;
  };

  const spin = async () => {
    if (tokens < SPIN_COST) return { ok: false, reason: 'tokens' };
    const remaining = LOCKED_POOL.filter((id) => !unlocked.includes(id));
    if (remaining.length === 0) {
      await persist({ tokens: tokens - SPIN_COST + 40 });
      return { ok: true, consolation: 40 };
    }
    const won = remaining[Math.floor(Math.random() * remaining.length)];
    await persist({ tokens: tokens - SPIN_COST, unlocked_games: [...unlocked, won] });
    return { ok: true, won };
  };

  return { tokens, owned, equipped, unlocked, claimed, questState, claimQuest, buyCosmetic, equip, spin, refresh: checkUserAuth };
}