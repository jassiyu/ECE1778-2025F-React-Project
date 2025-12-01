import React from "react";
import {
  View,
  Text,
  Pressable,
  Switch,
  StyleSheet,
} from "react-native";
import { colors } from "../constants/colors";
import { ActionSheetIOS, TouchableOpacity } from "react-native";


type FilterType = "all" | "today" | "upcoming";
type SortType = "none" | "due" | "priority";
type SortOrder = "asc" | "desc";

type Props = {
  filter: FilterType;
  onChangeFilter: (f: FilterType) => void;

  sortBy: SortType;
  setSortBy: (s: SortType) => void;

  sortOrder: SortOrder;
  setSortOrder: (o: SortOrder) => void;

  showCompleted: boolean;
  onToggleCompleted: () => void;
};

export default function TaskFilters({
  filter,
  onChangeFilter,
  sortBy,
  setSortBy,
  sortOrder,
  setSortOrder,
  showCompleted,
  onToggleCompleted,
}: Props) {
  function openSortMenu() {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: ["Cancel", "None", "Due Date", "Priority"],
        cancelButtonIndex: 0,
      },
      (index) => {
        if (index === 1) setSortBy("none");
        if (index === 2) setSortBy("due");
        if (index === 3) setSortBy("priority");
      }
    );
  }

  return (
    <View style={styles.container}>

      {/* ---------- FILTER TABS ---------- */}
      <View style={styles.segment}>
        {(["all", "today", "upcoming"] as FilterType[]).map((item) => (
          <Pressable
            key={item}
            onPress={() => onChangeFilter(item)}
            style={[
              styles.segmentButton,
              filter === item && styles.segmentActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                filter === item && styles.segmentTextActive,
              ]}
            >
              {item.toUpperCase()}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* ---------- SORT SECTION ---------- */}
      <View style={styles.sortRow}>
        <TouchableOpacity style={styles.sortBox} onPress={openSortMenu}>
          <Text style={styles.sortText}>
            Sort: {sortBy === "none" ? "None" : sortBy === "due" ? "Due Date" : "Priority"}
          </Text>
        </TouchableOpacity>

        {/* Asc / Desc toggle */}
        {sortBy !== "none" && (
          <Pressable
            style={styles.sortButton}
            onPress={() =>
              setSortOrder(sortOrder === "asc" ? "desc" : "asc")
            }
          >
            <Text style={styles.sortLabel}>
              {sortOrder === "asc" ? "↑ Asc" : "↓ Desc"}
            </Text>
          </Pressable>
        )}
      </View>

      {/* ---------- SHOW COMPLETED ---------- */}
      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>Show Completed</Text>
        <Switch
          value={showCompleted}
          onValueChange={onToggleCompleted}
          thumbColor={showCompleted ? colors.primary : "#ccc"}
          trackColor={{ true: "#dbe6ff", false: "#ccc" }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 16,
  },

  // ----- segment filter -----
  segment: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: 10,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentText: {
    color: colors.textSecondary,
    fontWeight: "500",
  },
  segmentTextActive: {
    color: colors.white,
    fontWeight: "600",
  },

  // ----- sort box -----
  sortBox: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 10,
  },

  sortText: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: "500",
  },

  // ----- sort row -----
  sortRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },
  sortButton: {
    alignSelf: "flex-start",
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sortLabel: {
    fontSize: 14,
    color: colors.textPrimary,
  },

  // ----- toggle show completed -----
  toggleRow: {
    marginTop: 14,
    paddingHorizontal: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  toggleLabel: {
    fontSize: 16,
    color: colors.textPrimary,
  },
});