import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  BookOpen, Lightbulb, Calendar, Users, Palette,
  Settings, Crown, ChevronLeft, ChevronRight, PenTool, LogOut,
  Sun, Moon, Eye, Trophy, Swords
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { useTheme } from '@/lib/ThemeContext';
import MusicPlayer from './MusicPlayer';

const navItems = [
  { path: '/books', label: 'Meus Livros', icon: BookOpen },
  { path: '/ideas', label: 'Ideias', icon: Lightbulb },
  { path: '/calendar', label: 'Agenda', icon: Calendar },
  { path: '/characters', label: 'Personagens', icon: Users },
  { path: '/covers', label: 'Capas', icon: Palette },
  { path: '/beta-readers', label: 'Leitura Beta', icon: Eye },
  { path: '/challenges', label: 'Desafios', icon: Swords },
  { path: '/achievements', label: 'Conquistas', icon: Trophy },
  { path: '/settings', label: 'Configurações', icon: Settings },
];

export default function Sidebar({ user, collapsed, onToggle }) {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <aside className={`fixed left-0 top-0 h-full bg-sidebar border-r border-sidebar-border z-40 transition-all duration-300 flex flex-col ${collapsed ? 'w-16' : 'w-64'}`}>
      {/* Logo + theme toggle */}
      <div className={`p-4 flex items-center border-b border-sidebar-border ${collapsed ? 'justify-center' : 'gap-3'}`}>
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
          <PenTool className="w-4 h-4 text-primary-foreground" />
        </div>
        {!collapsed && <span className="font-bold text-lg font-playfair text-sidebar-foreground flex-1">EscritorAI</span>}
        {!collapsed && (
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-all flex-shrink-0"
            title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* User */}
      {!collapsed && (
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                {getInitials(user?.full_name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate text-sidebar-foreground">{user?.full_name || 'Escritor'}</p>
              <Badge variant="outline" className="text-xs mt-0.5 border-secondary/40 text-secondary">
                <Crown className="w-3 h-3 mr-1" />
                Grátis
              </Badge>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          return (
            <Link key={item.path} to={item.path}>
              <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                ${isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                  : 'text-sidebar-foreground/65 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground'
                }
                ${collapsed ? 'justify-center' : ''}
              `}>
                <item.icon className={`w-5 h-5 flex-shrink-0 transition-colors ${isActive ? 'text-sidebar-primary' : ''}`} />
                {!collapsed && <span className="text-sm">{item.label}</span>}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Music player */}
      <MusicPlayer collapsed={collapsed} />

      {/* Bottom controls */}
      <div className="p-3 border-t border-sidebar-border space-y-0.5">
        {collapsed && (
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center w-full px-3 py-2.5 rounded-lg text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-all"
            title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        )}
        <button
          onClick={() => base44.auth.logout()}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-all w-full ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut className="w-5 h-5" />
          {!collapsed && <span className="text-sm">Sair</span>}
        </button>
        <button
          onClick={onToggle}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-all w-full ${collapsed ? 'justify-center' : ''}`}
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          {!collapsed && <span className="text-sm">Recolher</span>}
        </button>
      </div>
    </aside>
  );
}