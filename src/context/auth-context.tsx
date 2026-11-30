import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { User } from "../../type/entity";
import {
  useGetProfile,
  useGetProfileProgress,
} from "@/hook/api/profile/use-get-profile";
import { ProfileProgressResponse } from "../../type/api/profile/profile-progress";
import { useQueryClient } from "@tanstack/react-query";
import { useCalculateFitness } from "@/hook/api/public/use-calculate-fitness";
import moment from "moment";
import { Dialog, DialogContent, DialogFooter } from "@/component/ui/dialog";
import { fitnessLevels } from "@/constant/fitness/fitness-levels";
import { Button, Text, View } from "@/component/ui";
import { TrophyIcon } from "lucide-react-native";
import { LoadingBrain } from "@/app/(auth)/onboarding/measurement";
import { Fonts } from "@/constant/theme";
import { StyleSheet } from "react-native";
import { useUpdateProfile } from "@/hook/api/profile/use-update-profile";

type AuthContext = {
  user: User | null;
  progress: ProfileProgressResponse | null;
  setUser: (user: User | null) => void;
  isLoaded: boolean;
};

const AuthContext = createContext({} as AuthContext);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [fitnessDialogVisible, setFitnessDialogVisible] = useState(false);
  const [updatedFitnessLevel, setUpdatedFitnessLevel] = useState<string | null>(
    null,
  );
  const [isCalculating, setIsCalculating] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const {
    query: { isPending, data },
  } = useGetProfile();
  const { query: progressQuery } = useGetProfileProgress();
  const { mutation } = useUpdateProfile();

  const progress = progressQuery.data?.data || null;
  const fitnessLevel = fitnessLevels.find(
    (v) => v.name.toLowerCase() === updatedFitnessLevel,
  );

  useEffect(() => {
    if (isPending || isLoaded) {
      return;
    }

    const timeout = setTimeout(async () => {
      setIsLoaded(true);
    }, 1000);

    return () => {
      clearTimeout(timeout);
    };
  }, [isPending]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUser(data?.data || null);
    queryClient.invalidateQueries({ queryKey: ["get-profile-progress"] });
  }, [data?.data]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/immutability
    calculateFitness();
  }, [user, progress]);

  async function calculateFitness() {
    if (isCalculating || !user?.profile) {
      setIsCalculating(false);
      return;
    }

    const diffDay = moment().diff(moment(user?.profile.updated_at), "days");
    const sessions = progress?.sessions || 1;

    if (sessions % 7 !== 0 || diffDay < 7) {
      setIsCalculating(false);
      return;
    }

    try {
      setUpdatedFitnessLevel(null);
      const data = {
        birth_date: user?.profile?.birth_date || "2000-01-01",
        gender: user?.profile?.gender || "male",
        height: user?.profile?.height || 175,
        weight: user?.profile?.weight || 70,
        water_intake_daily: user?.profile?.water_intake_daily || 1.5,
        workout_duration_per_day:
          progress?.avgMinutesPerSession ||
          user?.profile?.workout_duration_per_day ||
          2,
        workout_freq_per_week:
          progress?.avgWorkoutDayPerWeek ||
          user?.profile?.workout_freq_per_week ||
          0.5,
        reminder_days: user?.profile?.reminder_days || [],
        reminder_time: user?.profile?.reminder_time || "08:00:00",
      };
      const updatedUser = await mutation.mutateAsync(data);

      const fitnessLevel =
        updatedUser?.data.profile?.fitness_level ??
        user?.profile?.fitness_level ??
        null;

      setFitnessDialogVisible(true);
      await new Promise((res) => setTimeout(res, 2000));
      setUpdatedFitnessLevel(fitnessLevel);
    } catch (error) {
      console.error("Failed to update preferences:", error);
    }

    setIsCalculating(false);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        isLoaded,
        progress,
      }}
    >
      {children}
      <Dialog
        open={fitnessDialogVisible}
        onOpenChange={setFitnessDialogVisible}
      >
        <DialogContent dismissOnBackdropPress={!!fitnessLevel}>
          {fitnessLevel ? (
            <View variant="ghost" style={styles.fitnessResult}>
              <TrophyIcon size={Fonts.size.xl6} color={fitnessLevel.color} />
              <View variant="ghost" style={styles.fitnessResult}>
                <Text variant="muted">Your Fitness Level</Text>
                <Text
                  weight="bold"
                  size="xl5"
                  style={{ color: fitnessLevel.color }}
                >
                  {fitnessLevel.name}
                </Text>
              </View>
              <Text variant="muted">{fitnessLevel.description}</Text>
            </View>
          ) : (
            <View variant="ghost" style={styles.fitnessResult}>
              <LoadingBrain />
              <Text variant="muted">Measuring your fitness level...</Text>
            </View>
          )}

          {fitnessLevel && (
            <DialogFooter>
              <Button
                variant="ghost"
                onPress={() => setFitnessDialogVisible(false)}
              >
                <Text>Close</Text>
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </AuthContext.Provider>
  );
}

const styles = StyleSheet.create({
  fitnessResult: {
    alignItems: "center",
    paddingVertical: 24,
  },
  fitnessLabel: {
    fontSize: 14,
  },
  fitnessValue: {
    fontSize: 28,
    fontWeight: "700",
  },
});
