import React from "react";
import { useHistory, useLocation } from "react-router-dom";
import { Navbar, NavbarBrand, NavbarContent, NavbarItem, Link, Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Avatar } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useAuth } from "../contexts/auth-context";

interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const history = useHistory();
  const location = useLocation();
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const handleLogout = () => {
    logout();
    history.push("/");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar maxWidth="2xl" className="border-b border-divider">
        <NavbarBrand>
          <Link href="/dashboard" className="flex items-center gap-2 text-primary">
            <Icon icon="lucide:leaf" width={24} height={24} />
            <p className="font-semibold text-inherit">KrishiSuraksha</p>
          </Link>
        </NavbarBrand>
        
        <NavbarContent className="hidden sm:flex gap-4" justify="center">
          <NavbarItem isActive={isActive("/dashboard")}>
            <Link color={isActive("/dashboard") ? "primary" : "foreground"} href="/dashboard">
              Home
            </Link>
          </NavbarItem>
          <NavbarItem isActive={isActive("/crop-recommendation")}>
            <Link color={isActive("/crop-recommendation") ? "primary" : "foreground"} href="/crop-recommendation">
              Crop Recommendation
            </Link>
          </NavbarItem>
          <NavbarItem isActive={isActive("/diagnosis")}>
            <Link color={isActive("/diagnosis") ? "primary" : "foreground"} href="/diagnosis">
              Diagnosis
            </Link>
          </NavbarItem>
          <NavbarItem isActive={isActive("/voice-assistant")}>
            <Link color={isActive("/voice-assistant") ? "primary" : "foreground"} href="/voice-assistant">
              Voice Assistant
            </Link>
          </NavbarItem>
          <NavbarItem isActive={isActive("/government-schemes")}>
            <Link color={isActive("/government-schemes") ? "primary" : "foreground"} href="/government-schemes">
              Govt. Schemes
            </Link>
          </NavbarItem>
        </NavbarContent>
        
        <NavbarContent justify="end">
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Avatar
                as="button"
                className="transition-transform"
                name={user?.name || "User"}
                size="sm"
              />
            </DropdownTrigger>
            <DropdownMenu aria-label="Profile Actions" variant="flat">
              <DropdownItem key="profile" className="h-14 gap-2">
                <p className="font-semibold">Signed in as</p>
                <p className="font-semibold">{user?.email}</p>
              </DropdownItem>
              <DropdownItem key="settings">My Profile</DropdownItem>
              <DropdownItem key="soil_test" href="/soil-test">Soil Test Report</DropdownItem>
              <DropdownItem key="logout" color="danger" onPress={handleLogout}>
                Log Out
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </NavbarContent>
      </Navbar>
      
      <main className="flex-grow">
        {children}
      </main>
      
      <footer className="py-4 px-6 border-t border-divider">
        <div className="max-w-7xl mx-auto text-center text-default-500 text-sm">
          &copy; {new Date().getFullYear()} KrishiSuraksha - Smart Agriculture Advisory
        </div>
      </footer>
    </div>
  );
};

export default AppLayout;