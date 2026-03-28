import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, Truck, XCircle, ChefHat, Package } from 'lucide-react';

interface Order {
  id: string;
  status: string;
  total_amount: number;
  delivery_address: string;
  notes: string;
  created_at: string;
  restaurants: { name: string } | null;
  order_items: { item_name: string; quantity: number; price: number }[];
}

const statusConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  pending: { label: 'Pending', icon: <Clock className="h-4 w-4" />, color: 'bg-warning text-warning-foreground' },
  accepted: { label: 'Accepted', icon: <CheckCircle className="h-4 w-4" />, color: 'bg-info text-info-foreground' },
  preparing: { label: 'Preparing', icon: <ChefHat className="h-4 w-4" />, color: 'bg-info text-info-foreground' },
  out_for_delivery: { label: 'On the way', icon: <Truck className="h-4 w-4" />, color: 'bg-primary text-primary-foreground' },
  delivered: { label: 'Delivered', icon: <Package className="h-4 w-4" />, color: 'bg-success text-success-foreground' },
  rejected: { label: 'Rejected', icon: <XCircle className="h-4 w-4" />, color: 'bg-destructive text-destructive-foreground' },
};

const CustomerOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from('orders')
        .select('*, restaurants(name), order_items(item_name, quantity, price)')
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false });
      setOrders((data as any) ?? []);
      setLoading(false);
    };
    fetch();

    const channel = supabase
      .channel('customer-orders')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `customer_id=eq.${user.id}` }, () => fetch())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  if (loading) return <div className="flex items-center justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 font-heading text-3xl font-bold text-foreground">My Orders</h1>
      {orders.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">No orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const config = statusConfig[order.status] ?? statusConfig.pending;
            return (
              <Card key={order.id} className="animate-fade-in">
                <CardContent className="p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="font-heading font-semibold text-foreground">{order.restaurants?.name ?? 'Restaurant'}</p>
                      <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString()} · {new Date(order.created_at).toLocaleTimeString()}</p>
                    </div>
                    <Badge className={`${config.color} flex items-center gap-1`}>
                      {config.icon} {config.label}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-sm">
                    {order.order_items?.map((item, i) => (
                      <div key={i} className="flex justify-between text-muted-foreground">
                        <span>{item.quantity}× {item.item_name}</span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                    <span className="text-sm text-muted-foreground">{order.delivery_address}</span>
                    <span className="font-heading font-bold text-primary">${Number(order.total_amount).toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CustomerOrders;
