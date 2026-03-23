import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useGetCountdown() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["countdown"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCountdown();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetCountdown() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      targetTime,
      eventLabel,
    }: {
      targetTime: bigint;
      eventLabel: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.setCountdown(targetTime, eventLabel);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["countdown"] });
    },
  });
}

export function useClearCountdown() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      const a = actor as any;
      return a.clearCountdown();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["countdown"] });
    },
  });
}
