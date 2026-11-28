import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { ReadingSettings, TextSizeOption } from "@/lib/types";

interface ReadingSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: ReadingSettings;
  onUpdate: (patch: Partial<ReadingSettings>) => void;
  onReset: () => void;
}

const TEXT_SIZE_OPTIONS: Array<{ value: TextSizeOption; label: string }> = [
  { value: "normal", label: "Normal" },
  { value: "grande", label: "Grande" },
  { value: "muy_grande", label: "Muy grande" },
];

export function ReadingSettingsDialog({
  open,
  onOpenChange,
  settings,
  onUpdate,
  onReset,
}: ReadingSettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] max-w-md overflow-y-auto rounded-xl border-ecos-bubble-border bg-card p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-primary">Configuración</DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            Adapta cómo se ve el texto en este equipo. Se aplica al instante.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 space-y-5">
          <fieldset className="space-y-2">
            <legend className="text-base font-medium">Tema</legend>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "claro", label: "Claro" },
                  { value: "oscuro", label: "Oscuro" },
                  { value: "sistema", label: "Según el sistema" },
                ] as const
              ).map((option) => (
                <Button
                  key={option.value}
                  variant={settings.theme === option.value ? "default" : "outline"}
                  size="ecos"
                  className="min-h-11 px-2 py-2"
                  aria-pressed={settings.theme === option.value}
                  onClick={() => onUpdate({ theme: option.value })}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="text-base font-medium text-foreground">Tamaño de texto</legend>
            <div className="grid grid-cols-3 gap-2">
              {TEXT_SIZE_OPTIONS.map((opt) => {
                const selected = settings.textSize === opt.value;
                return (
                  <Button
                    variant="ecos"
                    size="ecos"
                    key={opt.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onUpdate({ textSize: opt.value })}
                    className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-control-border bg-card text-foreground hover:bg-secondary"
                    }`}
                  >
                    {opt.label}
                  </Button>
                );
              })}
            </div>
          </fieldset>

          <div className="space-y-4">
            <div className="flex min-h-11 items-center justify-between gap-4">
              <Label htmlFor="reading-easy-font" className="cursor-pointer text-base font-medium">
                Fuente de lectura fácil
              </Label>
              <Switch
                id="reading-easy-font"
                checked={settings.easyFont}
                onCheckedChange={(checked) => onUpdate({ easyFont: checked })}
              />
            </div>

            <div className="flex min-h-11 items-center justify-between gap-4">
              <Label
                htmlFor="reading-wide-spacing"
                className="cursor-pointer text-base font-medium"
              >
                Más espacio entre líneas
              </Label>
              <Switch
                id="reading-wide-spacing"
                checked={settings.wideLineSpacing}
                onCheckedChange={(checked) => onUpdate({ wideLineSpacing: checked })}
              />
            </div>

            <div className="flex min-h-11 items-center justify-between gap-4">
              <Label
                htmlFor="reading-high-contrast"
                className="cursor-pointer text-base font-medium"
              >
                Alto contraste
              </Label>
              <Switch
                id="reading-high-contrast"
                checked={settings.highContrast}
                onCheckedChange={(checked) => onUpdate({ highContrast: checked })}
              />
            </div>

            <div className="flex min-h-11 items-center justify-between gap-4">
              <Label
                htmlFor="reading-reduce-motion"
                className="cursor-pointer text-base font-medium"
              >
                Reducir animaciones
              </Label>
              <Switch
                id="reading-reduce-motion"
                checked={settings.reduceMotion}
                onCheckedChange={(checked) => onUpdate({ reduceMotion: checked })}
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              variant="ecos"
              size="ecos"
              type="button"
              onClick={onReset}
              className="min-h-11 rounded-xl border border-control-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
            >
              Restablecer ajustes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
