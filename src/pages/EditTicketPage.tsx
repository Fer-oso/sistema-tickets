import TicketForm from "@/components/tickets/TicketForm";
import { Button } from "@/components/ui/button";
import { useTicketContext } from "@/context/TicketContext";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

export default function EditTicketPage() {
  const { id } = useParams<{ id: string }>();
  const { tickets } = useTicketContext();
  const navigate = useNavigate();
  
  const ticket = tickets.find((t) => t.id === id);
  
  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center h-[40vh]">
        <h2 className="text-2xl font-bold mb-2">Ticket no encontrado</h2>
        <p className="text-muted-foreground mb-6">
          El ticket que buscas no existe o ha sido eliminado
        </p>
        <Button onClick={() => navigate("/tickets")}>
          Ver todos los tickets
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        size="sm"
        className="mb-4 -ml-3"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Volver
      </Button>
      
      <TicketForm mode="edit" />
    </div>
  );
}