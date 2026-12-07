import { zite } from 'zitejs/db';

export async function assertRoomAccess(roomId: string, email: string) {
  if (roomId === 'global') return;
  const room = await zite.chatRooms.findOne({ id: roomId });
  const members: string[] = JSON.parse(room?.memberEmails || '[]');
  if (!members.includes(email)) throw new Error('You are not in this room');
}
