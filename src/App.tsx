import { useState, useEffect } from 'react';
import { Plus, MessageSquare, CheckCircle2, Clock, Package, Trash2, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { Order, OrderStatus, GRAIN_TYPES } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // New Order Form State
  const [newOrder, setNewOrder] = useState({
    customerName: '',
    phoneNumber: '',
    grainType: GRAIN_TYPES[0],
    weight: ''
  });

  // Load orders from localStorage
  useEffect(() => {
    const savedOrders = localStorage.getItem('chakki_orders');
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch (e) {
        console.error('Failed to parse orders', e);
      }
    }
  }, []);

  // Save orders to localStorage
  useEffect(() => {
    localStorage.setItem('chakki_orders', JSON.stringify(orders));
  }, [orders]);

  const handleAddOrder = () => {
    if (!newOrder.customerName || !newOrder.phoneNumber || !newOrder.weight) {
      toast.error('Please fill in all fields');
      return;
    }

    const order: Order = {
      id: Math.random().toString(36).substring(2, 9),
      customerName: newOrder.customerName,
      phoneNumber: newOrder.phoneNumber,
      grainType: newOrder.grainType,
      weight: parseFloat(newOrder.weight),
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setOrders([order, ...orders]);
    setIsAddDialogOpen(false);
    setNewOrder({ customerName: '', phoneNumber: '', grainType: GRAIN_TYPES[0], weight: '' });
    toast.success('Order added successfully');
  };

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status, updatedAt: new Date().toISOString() } : o));
    toast.info(`Order status updated to ${status}`);
  };

  const deleteOrder = (id: string) => {
    setOrders(orders.filter(o => o.id !== id));
    toast.error('Order deleted');
  };

  const sendWhatsAppMessage = (order: Order) => {
    let message = '';
    if (order.status === 'pending') {
      message = `नमस्कार ${order.customerName} 🙏,\nतुमचे ${order.weight} किलो ${order.grainType} दळणाचे काम स्वीकारले आहे. ते तयार झाल्यावर आम्ही तुम्हाला कळवू.\nधन्यवाद!`;
    } else if (order.status === 'processing') {
      message = `नमस्कार ${order.customerName} 🙏,\nतुमचे ${order.weight} किलो ${order.grainType} दळणाचे काम सध्या चालू आहे.\nधन्यवाद!`;
    } else if (order.status === 'ready') {
      message = `नमस्कार 🙏\nआपले पीठ तयार झाले आहे. कृपया येऊन घेऊन जावे.\nधन्यवाद!`;
    } else if (order.status === 'delivered') {
      message = `नमस्कार ${order.customerName} 🙏,\nतुमचे दळण पोहोचले आहे. आमची सेवा निवडल्याबद्दल धन्यवाद!`;
    }

    const encodedMessage = encodeURIComponent(message);
    // Ensure phone number is digits only for WhatsApp URL
    const cleanPhone = order.phoneNumber.replace(/\D/g, '');
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         order.phoneNumber.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    const orderDate = new Date(order.createdAt).setHours(0, 0, 0, 0);
    const start = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null;
    const end = endDate ? new Date(endDate).setHours(0, 0, 0, 0) : null;
    
    const matchesDate = (!start || orderDate >= start) && (!end || orderDate <= end);
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'processing': return <Package className="w-4 h-4 text-blue-500" />;
      case 'ready': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'delivered': return <Package className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'pending': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>;
      case 'processing': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Processing</Badge>;
      case 'ready': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Ready</Badge>;
      case 'delivered': return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Delivered</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-serif font-bold tracking-tight text-primary">Flour Mill System</h1>
            <div className="flex items-center gap-2">
              <p className="text-muted-foreground">Manage your chakki orders and notify customers via WhatsApp.</p>
              <Badge variant="outline" className="text-[10px] bg-green-50 text-green-600 border-green-200 py-0 h-5">
                Auto-Saved
              </Badge>
            </div>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger render={<Button size="lg" className="rounded-full shadow-lg hover:shadow-xl transition-all" />}>
              <Plus className="mr-2 h-5 w-5" /> New Order
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">Add New Order</DialogTitle>
                <DialogDescription>
                  Enter customer details and grain information.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Customer Name</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Rahul Sharma" 
                    value={newOrder.customerName}
                    onChange={(e) => setNewOrder({...newOrder, customerName: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">WhatsApp Number</Label>
                  <Input 
                    id="phone" 
                    placeholder="e.g. 919876543210" 
                    value={newOrder.phoneNumber}
                    onChange={(e) => setNewOrder({...newOrder, phoneNumber: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="grain">Grain Type</Label>
                    <Select 
                      value={newOrder.grainType} 
                      onValueChange={(v) => setNewOrder({...newOrder, grainType: v})}
                    >
                      <SelectTrigger id="grain">
                        <SelectValue placeholder="Select grain" />
                      </SelectTrigger>
                      <SelectContent>
                        {GRAIN_TYPES.map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="weight">Weight (kg)</Label>
                    <Input 
                      id="weight" 
                      type="number" 
                      placeholder="e.g. 10" 
                      value={newOrder.weight}
                      onChange={(e) => setNewOrder({...newOrder, weight: e.target.value})}
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAddOrder} className="w-full">Create Order</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </header>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-white/50 backdrop-blur-sm border-none shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs uppercase tracking-wider font-semibold">Total Orders</CardDescription>
              <CardTitle className="text-3xl font-serif">{orders.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-yellow-50/50 backdrop-blur-sm border-none shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs uppercase tracking-wider font-semibold text-yellow-700">Pending</CardDescription>
              <CardTitle className="text-3xl font-serif text-yellow-700">{orders.filter(o => o.status === 'pending').length}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-green-50/50 backdrop-blur-sm border-none shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs uppercase tracking-wider font-semibold text-green-700">Ready</CardDescription>
              <CardTitle className="text-3xl font-serif text-green-700">{orders.filter(o => o.status === 'ready').length}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-blue-50/50 backdrop-blur-sm border-none shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs uppercase tracking-wider font-semibold text-blue-700">In Process</CardDescription>
              <CardTitle className="text-3xl font-serif text-blue-700">{orders.filter(o => o.status === 'processing').length}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Main Content */}
        <Card className="border-none shadow-xl overflow-hidden bg-white/80 backdrop-blur-md">
          <CardHeader className="border-b bg-muted/30">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle className="font-serif text-2xl">Order Management</CardTitle>
                <CardDescription>Track and update customer orders.</CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 bg-background border rounded-md px-2 py-1">
                  <Label htmlFor="startDate" className="text-xs text-muted-foreground">From</Label>
                  <Input
                    id="startDate"
                    type="date"
                    className="h-7 w-[130px] border-none bg-transparent p-0 text-xs focus-visible:ring-0"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                  <Label htmlFor="endDate" className="text-xs text-muted-foreground ml-2">To</Label>
                  <Input
                    id="endDate"
                    type="date"
                    className="h-7 w-[130px] border-none bg-transparent p-0 text-xs focus-visible:ring-0"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                  {(startDate || endDate) && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 ml-1" 
                      onClick={() => { setStartDate(''); setEndDate(''); }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search customer..."
                    className="pl-9 w-[200px] md:w-[250px] bg-background h-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[130px] bg-background h-9">
                    <Filter className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="ready">Ready</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-semibold">Customer</TableHead>
                    <TableHead className="font-semibold">Grain & Weight</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Date</TableHead>
                    <TableHead className="text-right font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence mode="popLayout">
                    {filteredOrders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                          No orders found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredOrders.map((order) => (
                        <motion.tr
                          key={order.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="group hover:bg-muted/20 transition-colors"
                        >
                          <TableCell>
                            <div className="font-medium">{order.customerName}</div>
                            <div className="text-xs text-muted-foreground">{order.phoneNumber}</div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{order.grainType}</span>
                              <Badge variant="secondary" className="font-mono">{order.weight} kg</Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(order.status)}
                              {getStatusBadge(order.status)}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Select 
                                value={order.status} 
                                onValueChange={(v) => updateOrderStatus(order.id, v as OrderStatus)}
                              >
                                <SelectTrigger className="w-[120px] h-8 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="processing">Processing</SelectItem>
                                  <SelectItem value="ready">Ready</SelectItem>
                                  <SelectItem value="delivered">Delivered</SelectItem>
                                </SelectContent>
                              </Select>
                              
                              <Button 
                                variant="outline" 
                                size="icon" 
                                className="h-8 w-8 text-green-600 border-green-200 hover:bg-green-50"
                                onClick={() => sendWhatsAppMessage(order)}
                                title="Send WhatsApp"
                              >
                                <MessageSquare className="h-4 w-4" />
                              </Button>
                              
                              <Button 
                                variant="outline" 
                                size="icon" 
                                className="h-8 w-8 text-destructive border-destructive/20 hover:bg-destructive/10"
                                onClick={() => deleteOrder(order.id)}
                                title="Delete Order"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </motion.tr>
                      ))
                    )}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
      <Toaster position="top-right" richColors />
    </div>
  );
}
