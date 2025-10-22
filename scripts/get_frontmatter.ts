// extract from frontmatter of a markdown file
// usage: bun run $root/scripts/get_frontmatter.ts "$doc"
import fs from "fs";
import matter from "gray-matter";

const filePath = process.argv[2];
if (!filePath) {
  console.error("Usage: bun run get_frontmatter.ts <markdown-file>");
  process.exit(1);
}

try {
  const fileContent = fs.readFileSync(filePath, "utf-8");
  const frontmatter = matter(fileContent).data;
  if (Object.keys(frontmatter).length > 0) {
    frontmatter.path = filePath;
    console.log(JSON.stringify(frontmatter, null, 2));
  }
} catch (error) {}
