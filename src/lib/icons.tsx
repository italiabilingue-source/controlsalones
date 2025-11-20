import {
  Lightbulb,
  RectangleHorizontal,
  DoorOpen,
  Projector,
  Presentation,
  Droplets,
  Flame,
  Computer,
  Icon,
  HelpCircle,
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';

type IconComponent = ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;

export const itemIcons: Record<string, IconComponent> = {
  Lightbulb,
  RectangleHorizontal,
  DoorOpen,
  Projector,
  Presentation,
  Droplets,
  Flame,
  Computer,
  Default: HelpCircle,
};

export const getItemIcon = (iconName: string): IconComponent => {
  return itemIcons[iconName] || itemIcons.Default;
};
