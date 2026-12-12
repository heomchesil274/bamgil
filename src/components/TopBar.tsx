import { Link } from "react-router-dom";
import { Brand } from "./Brand";
import { Icon } from "./Icons";
import { ThemeToggle } from "./ThemeToggle";

export function TopBar() {
  return (
    <header className="topbar">
      <Brand />
      <div className="topbar__actions">
        <ThemeToggle compact />
        <Link to="/guide" className="icon-button" aria-label="안내 페이지로 이동">
          <Icon name="info" size={18} />
        </Link>
      </div>
    </header>
  );
}
