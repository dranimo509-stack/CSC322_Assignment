import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Slot, Booking } from "@/lib/mock-data";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Layout } from "@/components/layout";

export default function UserDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  // Queries
  const { data: slots, isLoading: isLoadingSlots } = useQuery({
    queryKey: ["slots"],
    queryFn: api.slots.getAvailable,
  });

  const { data: myBookings, isLoading: isLoadingBookings } = useQuery({
    queryKey: ["my-bookings"],
    queryFn: () => api.bookings.getMyBookings(user!.id),
    enabled: !!user,
  });

  // Mutations
  const bookMutation = useMutation({
    mutationFn: (slotId: string) => api.bookings.create(user!.id, slotId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["slots"] });
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      toast({
        title: "Booking Confirmed",
        description: "Your appointment has been successfully scheduled.",
      });
      setIsBookingOpen(false);
      setSelectedSlot(null);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Booking Failed",
        description: error.message,
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => api.bookings.cancel(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["slots"] });
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      toast({
        title: "Booking Cancelled",
        description: "Your appointment has been cancelled.",
      });
    },
  });

  const handleBook = () => {
    if (selectedSlot) {
      bookMutation.mutate(selectedSlot.id);
    }
  };

  // Group slots by date
  const slotsByDate = slots?.reduce((acc, slot) => {
    if (!acc[slot.date]) acc[slot.date] = [];
    acc[slot.date].push(slot);
    return acc;
  }, {} as Record<string, Slot[]>) || {};

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-serif font-bold text-primary">Patient Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.name}. Manage your appointments below.</p>
        </div>

        <Tabs defaultValue="book" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="book">Book Appointment</TabsTrigger>
            <TabsTrigger value="history">My Bookings</TabsTrigger>
          </TabsList>

          <TabsContent value="book" className="mt-6">
            <Card className="border-none shadow-md bg-white/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Available Time Slots</CardTitle>
                <CardDescription>Select a date and time to book your consultation.</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingSlots ? (
                  <div className="flex justify-center p-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : Object.keys(slotsByDate).length === 0 ? (
                  <div className="text-center p-8 text-muted-foreground">
                    <AlertCircle className="mx-auto h-10 w-10 mb-2 opacity-20" />
                    No available slots found.
                  </div>
                ) : (
                  <div className="grid gap-8">
                    {Object.entries(slotsByDate).sort().map(([date, dateSlots]) => (
                      <div key={date} className="space-y-4">
                        <h3 className="font-medium flex items-center gap-2 text-lg text-slate-700">
                          <CalendarIcon className="h-4 w-4 text-primary" />
                          {format(parseISO(date), "EEEE, MMMM d, yyyy")}
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                          {dateSlots.map((slot) => (
                            <Dialog key={slot.id} open={isBookingOpen && selectedSlot?.id === slot.id} onOpenChange={(open) => {
                              setIsBookingOpen(open);
                              if (open) setSelectedSlot(slot);
                            }}>
                              <DialogTrigger asChild>
                                <Button variant="outline" className="hover:bg-primary hover:text-white transition-colors border-primary/20">
                                  <Clock className="mr-2 h-3 w-3" />
                                  {slot.time}
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Confirm Booking</DialogTitle>
                                  <DialogDescription>
                                    Are you sure you want to book an appointment for:
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="py-4 bg-muted/30 rounded-lg p-4 text-center space-y-2">
                                  <div className="font-serif text-xl text-primary">
                                    {format(parseISO(slot.date), "MMMM d, yyyy")}
                                  </div>
                                  <div className="text-2xl font-bold text-slate-700">
                                    {slot.time}
                                  </div>
                                </div>
                                <DialogFooter>
                                  <Button variant="outline" onClick={() => setIsBookingOpen(false)}>Cancel</Button>
                                  <Button onClick={handleBook} disabled={bookMutation.isPending}>
                                    {bookMutation.isPending ? "Confirming..." : "Confirm Booking"}
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>My Appointments</CardTitle>
                <CardDescription>View your upcoming and past appointments.</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingBookings ? (
                   <div className="flex justify-center p-8">
                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                 </div>
                ) : myBookings?.length === 0 ? (
                  <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg">
                    No bookings found. Book your first appointment!
                  </div>
                ) : (
                  <ScrollArea className="h-[500px] pr-4">
                    <div className="space-y-4">
                      {myBookings?.map((booking: any) => (
                        <div key={booking.id} className="flex items-center justify-between p-4 rounded-lg border bg-card hover:shadow-sm transition-shadow">
                          <div className="flex items-start gap-4">
                            <div className={`p-2 rounded-full ${booking.status === 'confirmed' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                              {booking.status === 'confirmed' ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                            </div>
                            <div>
                              <h4 className="font-medium">{format(parseISO(booking.slot.date), "MMMM d, yyyy")} at {booking.slot.time}</h4>
                              <p className="text-sm text-muted-foreground">
                                Reference: #{booking.id.slice(0, 6)}
                              </p>
                              <div className="mt-2">
                                <Badge variant={booking.status === 'confirmed' ? 'default' : 'destructive'}>
                                  {booking.status.toUpperCase()}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          {booking.status === 'confirmed' && (
                            <Button 
                              variant="destructive" 
                              size="sm" 
                              onClick={() => cancelMutation.mutate(booking.id)}
                              disabled={cancelMutation.isPending}
                            >
                              Cancel
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
