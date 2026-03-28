import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, LogOut, UtensilsCrossed, User } from 'lucide-react';

const Navbar = () => {
  const { user, role, signOut } = useAuth();
  const { itemCount } = useCart();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-lg">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <UtensilsCrossed className="h-6 w-6 text-primary" />
          <span className="font-heading text-xl font-bold text-foreground">FeastFlow</span>
        </Link>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              {role === 'customer' && (
                <>
                  <Button variant={isActive('/restaurants') ? 'default' : 'ghost'} size="sm" asChild>
                    <Link to="/restaurants">Restaurants</Link>
                  </Button>
                  <Button variant={isActive('/orders') ? 'default' : 'ghost'} size="sm" asChild>
                    <Link to="/orders">My Orders</Link>
                  </Button>
                  <Button variant="ghost" size="sm" className="relative" asChild>
                    <Link to="/cart">
                      <ShoppingCart className="h-4 w-4" />
                      {itemCount > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                          {itemCount}
                        </span>
                      )}
                    </Link>
                  </Button>
                </>
              )}
              {role === 'restaurant' && (
                <>
                  <Button variant={isActive('/dashboard') ? 'default' : 'ghost'} size="sm" asChild>
                    <Link to="/dashboard">Dashboard</Link>
                  </Button>
                  <Button variant={isActive('/dashboard/orders') ? 'default' : 'ghost'} size="sm" asChild>
                    <Link to="/dashboard/orders">Orders</Link>
                  </Button>
                </>
              )}
              <Button variant="ghost" size="icon" onClick={signOut} title="Sign Out">
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button variant={isActive('/login') ? 'default' : 'ghost'} size="sm" asChild>
                <Link to="/login">Login</Link>
              </Button>
              <Button variant={isActive('/register') ? 'default' : 'outline'} size="sm" asChild>
                <Link to="/register">Register</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
