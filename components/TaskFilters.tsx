import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  Switch,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
} from "react-native";
import { colors } from "../constants/colors";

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
  
  const [sortModalVisible, setSortModalVisible] = useState(false);

  function openSortMenu() {
    setSortModalVisible(true); // 全平台都打开 modal
  }

  return (
    <>
      {/* MAIN UI */}
      <View style={styles.container}>

        {/* FILTER TABS */}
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

        {/* SORT SECTION */}
        <View style={styles.sortRow}>
          <TouchableOpacity style={styles.sortBox} onPress={openSortMenu}>
            <Text style={styles.sortText}>
              Sort: {sortBy === "none" ? "None" : sortBy === "due" ? "Due Date" : "Priority"}
            </Text>
          </TouchableOpacity>

          {/* asc / desc */}
          {sortBy !== "none" && (
            <Pressable
              style={styles.sortButton}
              onPress={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            >
              <Text style={styles.sortLabel}>
                {sortOrder === "asc" ? "↑ Asc" : "↓ Desc"}
              </Text>
            </Pressable>
          )}
        </View>

        {/* SHOW COMPLETED */}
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

      {/* UNIVERSAL SORT MODAL */}
      <Modal
        transparent
        visible={sortModalVisible}
        animationType="fade"
        onRequestClose={() => setSortModalVisible(false)}
      >
        <Pressable
          style={styles.modalBg}
          onPress={() => setSortModalVisible(false)}
        >
          {/* IMPORTANT: inner Pressable to STOP touch propagation */}
          <Pressable style={styles.modalBox} onPress={() => {}}>
            
            <Pressable
              onPress={() => {
                setSortBy("none");
                setSortModalVisible(false);
              }}
            >
              <Text style={styles.modalItem}>None</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setSortBy("due");
                setSortModalVisible(false);
              }}
            >
              <Text style={styles.modalItem}>Due Date</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setSortBy("priority");
                setSortModalVisible(false);
              }}
            >
              <Text style={styles.modalItem}>Priority</Text>
            </Pressable>

          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 16,
  },

  // SEGMENT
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

  // SORT BOX
  sortBox: {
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
  },

  sortRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },

  sortButton: {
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

  // SWITCH
  toggleRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  toggleLabel: {
    fontSize: 16,
    color: colors.textPrimary,
  },

  // MODAL
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: 240,
    backgroundColor: colors.white,
    borderRadius: 12,
    overflow: "hidden",
  },
  modalItem: {
    paddingVertical: 14,
    fontSize: 16,
    textAlign: "center",
    borderBottomWidth: 1,
    borderColor: "#eee",
    color: colors.textPrimary,
  },
});