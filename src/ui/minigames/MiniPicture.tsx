import type { PictureId } from '../../content/alphabet';
import { PICTURES } from '../../theme/pony/pictures';
import { PictureArt } from '../../theme/pony/PictureArt';

/** Картинка азбуки 100×100 в HTML; размер задаёт className. */
export function MiniPicture({ id, className = 'mg-pic' }: { id: PictureId; className?: string }) {
  const Pic = PICTURES[id];
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <PictureArt>
        <Pic />
      </PictureArt>
    </svg>
  );
}
