/**
 * Compares normalized follower and following account lists using Set lookups.
 *
 * @param {Array<{username: string, href?: string, timestamp?: number | null}>} followers
 * @param {Array<{username: string, href?: string, timestamp?: number | null}>} following
 */
export function compareInstagramLists(followers = [], following = []) {
  const followerUsernames = new Set(followers.map((user) => user.username))
  const followingUsernames = new Set(following.map((user) => user.username))

  const notFollowingBack = following
    .filter((user) => !followerUsernames.has(user.username))
    .sort((a, b) => {
      const aTs = typeof a.timestamp === 'number' ? a.timestamp : Infinity
      const bTs = typeof b.timestamp === 'number' ? b.timestamp : Infinity
      return aTs - bTs
    })

  const mutuals = following.filter((user) => followerUsernames.has(user.username))
  const fans = followers.filter((user) => !followingUsernames.has(user.username))

  return {
    notFollowingBack,
    mutuals,
    fans,
    stats: {
      followersCount: followers.length,
      followingCount: following.length,
      notFollowingBackCount: notFollowingBack.length,
      mutualsCount: mutuals.length,
      fansCount: fans.length,
    },
  }
}
