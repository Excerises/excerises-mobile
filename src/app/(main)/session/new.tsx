import {
  HomeScreen,
  HomeScreenTitle,
} from "@/component/screen/main/home-screen";
import {
  Button,
  FormControl,
  Select,
  SelectContent,
  SelectInput,
  SelectItem,
  SelectTrigger,
  Text,
  View,
} from "@/component/ui";
import { useNewSessionForm } from "@/hook/form/session/use-new-session-form";
import { capitalize } from "@/utils/common/text";
import { useRouter } from "expo-router";
import { ScrollView } from "react-native";
import {
  bodyParts,
  categories,
  categoriesByBodyPart,
  equipments,
  equipmentsByBodyPart,
  targets,
  targetsByBodyPart,
} from "@/constant/fitness/exercise";
import { ExerciseBodyPart } from "../../../../type/entity";
import { useEffect, useState } from "react";

export default function NewSession() {
  const router = useRouter();
  const { control, handleSubmit, setValues } = useNewSessionForm();

  const onSubmit = handleSubmit((values) => {
    router.push({
      pathname: "/session/recommendations",
      params: {
        body_part: values.body_part,
        equipment: values.equipment,
        target: values.target,
        category: values.category,
      },
    });
  });

  const [bodyPart, setBodyPart] = useState("");
  const bodyPartOptions: { label: string; value: string }[] = bodyParts.map(
    (v) => ({ label: capitalize(v), value: v }),
  );
  const equipmentOptions: { label: string; value: string }[] = (
    bodyPart ? equipmentsByBodyPart[bodyPart as ExerciseBodyPart] : equipments
  ).map((v) => ({ label: capitalize(v), value: v }));
  const targetOptions: { label: string; value: string }[] = (
    bodyPart ? targetsByBodyPart[bodyPart as ExerciseBodyPart] : targets
  ).map((v) => ({ label: capitalize(v), value: v }));
  const categoryOptions: { label: string; value: string }[] = (
    bodyPart ? categoriesByBodyPart[bodyPart as ExerciseBodyPart] : categories
  ).map((v) => ({ label: capitalize(v), value: v }));

  useEffect(() => {
    setValues({
      equipment: "",
      target: "",
      category: "",
    });
  }, [bodyPart]);

  return (
    <HomeScreen title={<HomeScreenTitle>New Session</HomeScreenTitle>} canBack>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View variant="ghost" style={{ gap: 20, paddingBottom: 40 }}>
          <View variant="ghost" style={{ gap: 6 }}>
            <Text size="xl" weight="bold">
              Set Your Preferences
            </Text>
            <Text variant="muted" size="sm">
              Choose your exercise preferences to find the best workout for you.
            </Text>
          </View>

          <FormControl
            control={control}
            name="body_part"
            label="Body Part"
            required
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(v) => {
                  setBodyPart(v as string);
                  field.onChange(v);
                }}
              >
                <SelectTrigger>
                  <SelectInput
                    value={
                      bodyPartOptions.find((v) => v.value == field.value)?.label
                    }
                    placeholder="Select body part"
                  />
                </SelectTrigger>
                <SelectContent>
                  {bodyPartOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <Text>{option.label}</Text>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />

          <FormControl
            control={control}
            name="target"
            label="Target Muscle"
            required
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger disabled={!bodyPart}>
                  <SelectInput
                    value={
                      targetOptions.find((v) => v.value == field.value)?.label
                    }
                    placeholder="Select target muscle"
                  />
                </SelectTrigger>
                <SelectContent>
                  {targetOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <Text>{option.label}</Text>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />

          <FormControl
            control={control}
            name="equipment"
            label="Equipment"
            required
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger disabled={!bodyPart}>
                  <SelectInput
                    value={
                      equipmentOptions.find((v) => v.value == field.value)
                        ?.label
                    }
                    placeholder="Select equipment"
                  />
                </SelectTrigger>
                <SelectContent>
                  {equipmentOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <Text>{option.label}</Text>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />

          <FormControl
            control={control}
            name="category"
            label="Category"
            required
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger disabled={!bodyPart}>
                  <SelectInput
                    value={
                      categoryOptions.find((v) => v.value == field.value)?.label
                    }
                    placeholder="Select category"
                  />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <Text>{option.label}</Text>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />

          <Button full size="lg" onPress={onSubmit}>
            <Text weight="semibold">Find Exercises</Text>
          </Button>
        </View>
      </ScrollView>
    </HomeScreen>
  );
}
