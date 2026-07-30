type MessageFavoriteButtonProps = {
  isFavorited: boolean;
  isLoading: boolean;
  disabled: boolean;
  onToggle: () => void;
};

export default function MessageFavoriteButton({
  isFavorited,
  isLoading,
  disabled,
  onToggle,
}: MessageFavoriteButtonProps) {
  return (
    <button
      type="button"
      aria-label={isFavorited ? "取消收藏" : "收藏消息"}
      aria-pressed={isFavorited}
      onClick={onToggle}
      disabled={disabled || isLoading}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
        isFavorited
          ? "text-amber-400 opacity-100"
          : "text-zinc-400 opacity-100 hover:bg-zinc-100 hover:text-amber-400 md:opacity-0 md:group-hover/message:opacity-100 md:focus:opacity-100"
      }`}
    >
      {isLoading ? "…" : "⭐"}
    </button>
  );
}
