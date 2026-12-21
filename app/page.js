import Board from './Board';
import { getBoard } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const board = await getBoard();
  return <Board initialHtml={board.html} initialUpdatedAt={board.updatedAt} />;
}
