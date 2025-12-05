import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Slot, Booking } from "@/lib/mock-data";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Layout } from "@/components/layout";
import { Plus, Users, Calendar, Trash2 } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Form state for new slot
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  // Queries
  const { data: bookings, isLoading: isLoadingBookings } = useQuery({
    queryKey: ["all-bookings"],
    queryFn: api.bookings.getAllBookings,
  });

  const { data: slots, isLoading: isLoadingSlots } = useQuery({
    queryKey: ["slots"],
    queryFn: api.slots.getAll,
  });

  // Mutations
  const createSlotMutation = useMutation({
    mutationFn: () => api.slots.create(newDate, newTime),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["slots"] });
      toast({ title: "Slot Created", description: "New time slot added successfully." });
      setNewDate("");
      setNewTime("");
    },
  });

  const cancelBookingMutation = useMutation({
    mutationFn: (id: string) => api.bookings.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["slots"] });
      toast({ title: "Booking Cancelled", description: "Booking has been removed." });
    },
  });

  const handleCreateSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDate || !newTime) return;
    createSlotMutation.mutate();
  };

  // Stats
  const totalBookings = bookings?.filter(b => b.status === 'confirmed').length || 0;
  const totalSlots = slots?.length || 0;
  const bookedSlots = slots?.filter(s => s.isBooked).length || 0;

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-serif font-bold text-primary">Admin Portal</h1>
          <p className="text-muted-foreground">Overview of clinic operations and schedule management.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalBookings}</div>
              <p className="text-xs text-muted-foreground">Confirmed appointments</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Slots</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalSlots}</div>
              <p className="text-xs text-muted-foreground">Available across all days</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupancy</CardTitle>
              <div className="h-4 w-4 text-muted-foreground">
                {totalSlots > 0 ? Math.round((bookedSlots / totalSlots) * 100) : 0}%
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{bookedSlots}</div>
              <p className="text-xs text-muted-foreground">Slots currently booked</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>All Bookings</CardTitle>
                <CardDescription>Manage patient appointments.</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingBookings ? (
                  <div>Loading...</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Patient</TableHead>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings?.map((booking: any) => (
                        <TableRow key={booking.id}>
                          <TableCell className="font-medium">{booking.patientName}</TableCell>
                          <TableCell>
                            {booking.slot ? (
                              <>
                                {format(parseISO(booking.slot.date), "MMM d")} at {booking.slot.time}
                              </>
                            ) : "Unknown"}
                          </TableCell>
                          <TableCell>
                            <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                              {booking.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => cancelBookingMutation.mutate(booking.id)}
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Actions */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Add Time Slot</CardTitle>
                <CardDescription>Create a new available appointment slot.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateSlot} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input 
                      type="date" 
                      required
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Time</Label>
                    <Input 
                      type="time" 
                      required
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={createSlotMutation.isPending}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Slot
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
