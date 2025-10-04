"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { saveEventAction, deleteEventAction } from "@/app/actions/admin";
import type { EventStatus, Organizer, Venue } from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CalendarIcon, Loader2, X } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export type AdminEventFormProps = {
  event?: {
    id: string;
    title: string;
    slug: string;
    description: string;
    excerpt: string | null;
    coverUrl: string | null;
    startAt: string;
    endAt: string;
    organizerId: string;
    venueId: string | null;
    status: EventStatus;
    tags: string[];
    priceMin: number | null;
    priceMax: number | null;
    currency: string | null;
  };
  organizers: Organizer[];
  venues: Venue[];
};

type FormState = {
  ok: boolean;
  message?: string;
};

const initialState: FormState = { ok: false };

export function AdminEventForm({ event, organizers, venues }: AdminEventFormProps) {
  const router = useRouter();
  const [state, setState] = useState<FormState>(initialState);
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [coverUrl, setCoverUrl] = useState(event?.coverUrl ?? "");

  const defaultStart = event ? new Date(event.startAt) : undefined;
  const defaultEnd = event ? new Date(event.endAt) : undefined;
  const [startDate, setStartDate] = useState<Date | undefined>(defaultStart);
  const [endDate, setEndDate] = useState<Date | undefined>(defaultEnd);

  useEffect(() => {
    setState(initialState);
  }, [event?.id]);

  const organizerOptions = useMemo(() => organizers.sort((a, b) => a.name.localeCompare(b.name)), [organizers]);
  const venueOptions = useMemo(() => venues.sort((a, b) => a.name.localeCompare(b.name)), [venues]);

  async function handleSubmit(formData: FormData) {
    if (startDate) {
      formData.set("startAt", startDate.toISOString());
    }
    if (endDate) {
      formData.set("endAt", endDate.toISOString());
    }
    if (coverUrl) {
      formData.set("coverUrl", coverUrl);
    }

    startTransition(async () => {
      const result = await saveEventAction(formData);
      setState(result);
      if (result.ok) {
        router.refresh();
        if (result.redirectTo) {
          router.push(result.redirectTo);
        }
      }
    });
  }

  async function handleDelete() {
    if (!event) return;
    const confirmed = window.confirm("¿Eliminar este evento? Esta acción no se puede deshacer.");
    if (!confirmed) return;
    startTransition(async () => {
      const result = await deleteEventAction(event.id);
      setState(result);
      if (result.ok && result.redirectTo) {
        router.push(result.redirectTo);
        router.refresh();
      }
    });
  }

  async function handleUpload(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);
    try {
      const response = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Error subiendo imagen");
      }
      const payload = (await response.json()) as { url: string };
      setCoverUrl(payload.url);
    } catch (error) {
      setState({ ok: false, message: error instanceof Error ? error.message : "Error subiendo imagen" });
    } finally {
      setUploading(false);
    }
  }

  return (
    <form
      action={handleSubmit}
      className="space-y-8 rounded-3xl border border-border/70 bg-background p-6 shadow-sm"
    >
      <input type="hidden" name="id" defaultValue={event?.id} />
      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-6">
          <div className="grid gap-2">
            <Label htmlFor="title">Título *</Label>
            <Input id="title" name="title" required defaultValue={event?.title} placeholder="Nombre atractivo del evento" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="excerpt">Resumen</Label>
            <Input
              id="excerpt"
              name="excerpt"
              maxLength={140}
              placeholder="Resumen breve que aparece en listados"
              defaultValue={event?.excerpt ?? ""}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Descripción *</Label>
            <Textarea
              id="description"
              name="description"
              required
              rows={6}
              defaultValue={event?.description}
              placeholder="Añade contexto, agenda y valor diferencial"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="tags">Tags (separados por coma)</Label>
            <Input id="tags" name="tags" placeholder="music, live, tech" defaultValue={event?.tags.join(", ")} />
            <p className="text-xs text-muted-foreground">Usamos los tags para las facetas de búsqueda.</p>
          </div>
        </div>
        <div className="space-y-6">
          <div className="grid gap-2">
            <Label>Portada</Label>
            <div className="relative flex h-44 w-full items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/40">
              {coverUrl ? (
                <div className="relative h-full w-full overflow-hidden rounded-2xl">
                  <Image src={coverUrl} alt="Cobertura" fill className="object-cover" />
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    className="absolute right-2 top-2 h-8 w-8"
                    onClick={() => setCoverUrl("")}
                  >
                    <X className="h-4 w-4" aria-hidden />
                    <span className="sr-only">Eliminar imagen</span>
                  </Button>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">Sube una imagen 1600×900 (JPG/PNG/WebP)</span>
              )}
            </div>
            <Input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) handleUpload(file);
              }}
              disabled={uploading}
            />
            {uploading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Subiendo imagen…
              </div>
            )}
          </div>

          <div className="grid gap-2">
            <Label>Fechas *</Label>
            <div className="grid gap-3">
              <DateField label="Inicio" date={startDate} onChange={setStartDate} required />
              <DateField label="Fin" date={endDate} onChange={setEndDate} required minDate={startDate ?? new Date()} />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="organizerId">Organizador *</Label>
            <Select name="organizerId" defaultValue={event?.organizerId} required>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona organizador" />
              </SelectTrigger>
              <SelectContent>
                {organizerOptions.map((organizer) => (
                  <SelectItem key={organizer.id} value={organizer.id}>
                    {organizer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="venueId">Venue</Label>
            <Select name="venueId" defaultValue={event?.venueId ?? ""}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona venue" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Sin definir</SelectItem>
                {venueOptions.map((venue) => (
                  <SelectItem key={venue.id} value={venue.id}>
                    {venue.name} · {venue.city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="status">Estado</Label>
            <Select name="status" defaultValue={event?.status ?? "PUBLISHED"}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DRAFT">Borrador</SelectItem>
                <SelectItem value="PUBLISHED">Publicado</SelectItem>
                <SelectItem value="ENDED">Finalizado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="priceMin">Precio mínimo</Label>
              <Input
                id="priceMin"
                name="priceMin"
                type="number"
                min={0}
                step={1}
                placeholder="0"
                defaultValue={event?.priceMin ?? ""}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="priceMax">Precio máximo</Label>
              <Input id="priceMax" name="priceMax" type="number" min={0} step={1} defaultValue={event?.priceMax ?? ""} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="currency">Moneda</Label>
              <Input id="currency" name="currency" maxLength={3} defaultValue={event?.currency ?? "EUR"} />
            </div>
          </div>
        </div>
      </div>

      {coverUrl && (
        <input type="hidden" name="coverUrl" value={coverUrl} />
      )}

      {state.message && (
        <Badge variant={state.ok ? "secondary" : "destructive"} className="inline-flex">
          {state.message}
        </Badge>
      )}

      <div className="flex flex-col justify-between gap-4 border-t border-border/70 pt-4 sm:flex-row sm:items-center">
        {event && (
          <Button type="button" variant="destructive" size="sm" onClick={handleDelete} disabled={isPending}>
            Eliminar evento
          </Button>
        )}
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={isPending || uploading} className="min-w-[150px]">
            {isPending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Guardando…
              </span>
            ) : (
              event ? "Guardar cambios" : "Crear evento"
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}

type DateFieldProps = {
  label: string;
  date: Date | undefined;
  onChange: (date: Date | undefined) => void;
  required?: boolean;
  minDate?: Date;
};

function DateField({ label, date, onChange, required, minDate }: DateFieldProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid gap-1 text-sm">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-start gap-2"
            aria-required={required}
          >
            <CalendarIcon className="h-4 w-4" aria-hidden />
            {date ? format(date, "PPPp", { locale: es }) : "Selecciona fecha"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(value) => {
              onChange(value ?? undefined);
              setOpen(false);
            }}
            initialFocus
            disabled={(currentDate) => (minDate ? currentDate < minDate : false)}
            numberOfMonths={1}
          />
        </PopoverContent>
      </Popover>
      <input type="hidden" name={label === "Inicio" ? "startAt" : "endAt"} value={date ? date.toISOString() : ""} />
    </div>
  );
}
