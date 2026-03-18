import { z } from "zod";
import { createMcpHandler } from "mcp-handler";

const handler = createMcpHandler(
    (server) => {

        // ==========================================
        // 工具 1: 搜索开源仓库
        // ==========================================
        server.tool(
            "search_github_repos",
            "通过关键词搜索 GitHub 上的开源项目",
            {
                keyword: z.string().describe("搜索关键词，例如 'react' 或 'mcp server'"),
            },
            async ({ keyword }) => {
                try {
                    const res = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(keyword)}&per_page=5`, {
                        headers: {
                            "User-Agent": "My-MCP-Server",
                            "Authorization": `Bearer ${process.env.GITHUB_TOKEN}`
                        }
                    });

                    if (!res.ok) throw new Error(`GitHub 拒绝了请求: ${res.status}`);

                    const data = await res.json();
                    const result = data.items.map((repo: any) => `项目名: ${repo.full_name}, 星星数: ${repo.stargazers_count}, 链接: ${repo.html_url}`).join('\n');

                    return { content: [{ type: "text", text: result }] };
                } catch (error: any) {
                    return { content: [{ type: "text", text: `出错了: ${error.message}` }] };
                }
            }
        );

        // ==========================================
        // 工具 2: 搜索 GitHub 用户
        // ==========================================
        server.tool(
            "search_github_users",
            "通过用户名搜索 GitHub 用户信息",
            {
                username: z.string().describe("开发者的 GitHub 用户名"),
            },
            async ({ username }) => {
                try {
                    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
                        headers: {
                            "User-Agent": "My-MCP-Server",
                            "Authorization": `Bearer ${process.env.GITHUB_TOKEN}`
                        }
                    });
                    if (!res.ok) throw new Error("找不到该用户或触发速率限制");
                    const user = await res.json();
                    return { content: [{ type: "text", text: `名字: ${user.name}, Bio: ${user.bio || '无'}, 粉丝数: ${user.followers}, 他的主页: ${user.html_url}` }] };
                } catch (error: any) {
                    return { content: [{ type: "text", text: `搜索用户失败: ${error.message}` }] };
                }
            }
        );

    },
    {},
    { basePath: "/api" }
);

export { handler as GET, handler as POST };
