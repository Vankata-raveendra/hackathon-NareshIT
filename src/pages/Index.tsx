import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, ShoppingBag, Store, ArrowRight } from 'lucide-react';

const Index = () => {
  const { user, role } = useAuth();

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <div className="animate-fade-in space-y-6">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
            <UtensilsCrossed className="h-10 w-10 text-primary" />
          </div>
          <h1 className="font-heading text-4xl font-bold leading-tight text-foreground sm:text-5xl lg:text-6xl">
            Delicious food,<br />delivered fast
          </h1>
          <p className="mx-auto max-w-md text-lg text-muted-foreground">
            Order from your favorite local restaurants and track your delivery in real-time.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {!user ? (
              <>
                <Button size="lg" asChild>
                  <Link to="/register">Get Started <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/login">Sign In</Link>
                </Button>
              </>
            ) : role === 'customer' ? (
              <Button size="lg" asChild>
                <Link to="/restaurants"><ShoppingBag className="mr-2 h-4 w-4" /> Browse Restaurants</Link>
              </Button>
            ) : (
              <Button size="lg" asChild>
                <Link to="/dashboard"><Store className="mr-2 h-4 w-4" /> Go to Dashboard</Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border bg-muted/30 px-4 py-16">
        <div className="container mx-auto grid max-w-4xl grid-cols-1 gap-8 sm:grid-cols-3">
          {[
            { icon: '🍕', title: 'Browse Menus', desc: 'Explore diverse restaurants and their full menus' },
            { icon: '🛒', title: 'Easy Ordering', desc: 'Add items to cart and checkout in seconds' },
            { icon: '📦', title: 'Track Orders', desc: 'Real-time status updates from kitchen to doorstep' },
          ].map((f, i) => (
            <div key={i} className="animate-fade-in text-center" style={{ animationDelay: `${i * 150}ms` }}>
              <div className="mb-3 text-4xl">{f.icon}</div>
              <h3 className="font-heading text-lg font-semibold text-foreground">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Index;
