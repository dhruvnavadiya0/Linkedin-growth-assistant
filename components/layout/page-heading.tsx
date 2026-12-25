const papers = {
  lilac: 'bg-[#ebe4f9]',
  mint: 'bg-[#d9efe6]',
  peach: 'bg-[#ffe3d2]',
  gold: 'bg-[#ffedc3]',
};

export function PageHeading({ tone, children }: {
  tone: keyof typeof papers;
  children: React.ReactNode;
}) {
  return (
    <div className={`relative overflow-hidden rounded-2xl px-5 py-5 md:px-7 md:pr-[28%] ${papers[tone]}`}>
      {children}
      <svg aria-hidden="true" viewBox="0 0 300 150" preserveAspectRatio="xMaxYMax meet"
        className="absolute right-0 bottom-0 hidden h-full w-[26%] md:block">
        <circle cx="112" cy="113" r="37" fill="#ffab35"/>
        <path d="M0 75Q75 75 75 150 0 150 0 75Z" fill="#429985"/>
        <path d="M150 150Q150 0 300 0V150Z" fill="#8463b1"/>
        <path d="M150 150A75 75 0 0 1 300 150Z" fill="#382749"/>
        <path d="M225 150Q225 75 300 75 300 150 225 150Z" fill="#ff7849"/>
        <path d="M150 75Q75 75 75 0 150 0 150 75Z" fill="#fb834e"/>
        <path d="M150 75Q150 0 225 0 225 75 150 75Z" fill="#287361"/>
      </svg>
    </div>
  );
}
