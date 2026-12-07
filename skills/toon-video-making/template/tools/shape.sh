# a frame shape's composition and file names; source from a zsh script after setting SHAPE (9x16, 4x5, 1x1 or 16x9)
case ${SHAPE:-9x16} in
  9x16) COMP=Reel ;; 4x5) COMP=Reel-45 ;; 1x1) COMP=Reel-11 ;; 16x9) COMP=Reel-169 ;;
  *) echo "unknown shape $SHAPE (9x16, 4x5, 1x1, 16x9)" >&2; exit 1 ;;
esac
