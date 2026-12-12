type BlogPost = {
  url: string;
  frontmatter: {
    title: string;
    description?: string;
    date?: string | Date;
    tags?: string[];
  };
};

export const posts = Object.values(
  import.meta.glob<BlogPost>("../pages/blog/*.{md,mdx}", { eager: true }),
)
  .map(({ url, frontmatter }) => {
    const { date } = frontmatter;
    const timestamp =
      date instanceof Date ? date.getTime() : Date.parse(date ?? "");
    return { url, frontmatter, timestamp };
  })
  .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
