"use client";

import { useAuth } from "@/hooks/use-auth";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User as UserIcon } from "lucide-react";
import type { Role } from "@/lib/definitions";

export function RoleSwitcher() {
  const { role, setRole, users } = useAuth();
  const selectedUser = users.find(u => u.role === role);

  const onValueChange = (value: string) => {
    setRole(value as Role);
  };

  return (
    <Select value={role} onValueChange={onValueChange}>
      <SelectTrigger className="w-[200px] h-auto p-2 border-none shadow-none focus:ring-0 bg-transparent">
        <SelectValue asChild>
            <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                    <AvatarImage src={selectedUser?.avatarUrl} alt={selectedUser?.name} />
                    <AvatarFallback>
                        <UserIcon className="h-5 w-5" />
                    </AvatarFallback>
                </Avatar>
                <div className="text-left">
                    <div className="font-medium leading-tight">{selectedUser?.name}</div>
                    <div className="text-xs text-muted-foreground capitalize">{selectedUser?.role}</div>
                </div>
            </div>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {users.map((user) => (
          <SelectItem key={user.id} value={user.role}>
            <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                    <AvatarFallback>
                        <UserIcon className="h-5 w-5" />
                    </AvatarFallback>
                </Avatar>
                <div className="text-left">
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-muted-foreground capitalize">{user.role}</div>
                </div>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
