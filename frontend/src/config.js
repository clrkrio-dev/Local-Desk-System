// Starting app launchers. After you edit in Settings, the saved copy is used instead.
// In a shortcut URL, {host} becomes the address you opened Local Desk with,
// because "localhost" on the iPad would mean the iPad itself.

export const shortcuts = [
  { id: 'vscode', name: 'VS Code', detail: 'Editor', url: 'https://vscode.dev', brand: 'vscode', icon: 'code', tone: 'blue', launch: ['code', 'vscode://'] },
  { id: 'chatgpt', name: 'ChatGPT', detail: 'Chat AI', url: 'https://chatgpt.com', brand: 'chatgpt', icon: 'spark', tone: 'green', launch: [] },
  { id: 'claude', name: 'Claude AI', detail: 'Chat AI', url: 'https://claude.ai', brand: 'claude', icon: 'note', tone: 'amber', launch: ['claude://'] },
  { id: 'notion', name: 'Notion', detail: 'Notes', url: 'https://notion.so', brand: 'notion', icon: 'book', tone: 'violet', launch: ['notion://'] },
  { id: 'spotify', name: 'Spotify', detail: 'Music', url: 'https://open.spotify.com', brand: 'spotify', icon: 'music', tone: 'green', launch: ['spotify:'] },
  { id: 'github', name: 'GitHub', detail: 'Repositories', url: 'https://github.com', brand: 'github', icon: 'branch', tone: 'pink', launch: [] },
  { id: 'discord', name: 'Discord', detail: 'Chat', url: 'https://discord.com', brand: 'discord', icon: 'chat', tone: 'teal', launch: ['discord://'] },
]

export const commands = []
