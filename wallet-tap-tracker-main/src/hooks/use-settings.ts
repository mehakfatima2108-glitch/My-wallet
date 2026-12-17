import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import { profileQuery, updateSettings } from "@/lib/wallet-data";

/** The signed-in person's profile and a way to change their settings. */
export function useSettings() {
  const queryClient = useQueryClient();
  const { data: profile } = useSuspenseQuery(profileQuery);
  const mutation = useMutation({
    mutationFn: (patch: Parameters<typeof updateSettings>[1]) => updateSettings(profile.id, patch),
    onSettled: () => queryClient.invalidateQueries({ queryKey: profileQuery.queryKey }),
  });
  return { profile, save: mutation.mutate, saving: mutation.isPending, error: mutation.isError };
}
