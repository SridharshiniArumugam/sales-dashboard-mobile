import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  RefreshControl,
} from "react-native";
import { Card } from "react-native-paper";
import { LineChart } from "react-native-chart-kit";
import { Picker } from "@react-native-picker/picker";
import { useDashboardData } from "../hooks/useDashboardData";

const screenWidth = Dimensions.get("window").width;
const screenHeight = Dimensions.get("window").height;

const DashboardScreen = () => {
  const { data, loading, error } = useDashboardData();
  const [refreshing, setRefreshing] = useState(false);
  const [region, setRegion] = useState("All");

  // Pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  // Aggregate data by month if 'All' is selected
  const filteredData = useMemo(() => {
    if (region === "All") {
      // Group by month and year
      const monthMap = {};
      data.forEach((d) => {
        const key = `${d.month}-${d.year}`;
        if (!monthMap[key]) {
          monthMap[key] = {
            month: d.month,
            year: d.year,
            revenue: 0,
            forecast: 0,
            count: 0,
          };
        }
        monthMap[key].revenue += d.revenue;
        monthMap[key].forecast += d.forecast;
        monthMap[key].count += 1;
      });
      // Optionally, average the values
      return Object.values(monthMap)
        .map((item) => ({
          ...item,
          revenue: Math.round(item.revenue / item.count),
          forecast: Math.round(item.forecast / item.count),
        }))
        .sort((a, b) => {
          // Sort by year then by month order
          const months = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
          ];
          if (a.year !== b.year) return a.year - b.year;
          return months.indexOf(a.month) - months.indexOf(b.month);
        });
    }
    return data.filter((d) => d.region === region);
  }, [region, data]);

  // KPI
  const totalRevenue = filteredData.reduce((sum, d) => sum + d.revenue, 0);
  const totalForecast = filteredData.reduce((sum, d) => sum + d.forecast, 0);

  // Unique regions
  const regions = ["All", ...new Set(data.map((d) => d.region))];

  if (loading) return <Text>Loading dashboard...</Text>;
  if (error) return <Text>Error: {error}</Text>;

  return (
    <FlatList
      data={filteredData}
      keyExtractor={(item, index) => index.toString()}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      ListHeaderComponent={
        <>
          {/* Filter Dropdown */}
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={region}
              onValueChange={(value) => setRegion(value)}
            >
              {regions.map((r) => (
                <Picker.Item key={r} label={r} value={r} />
              ))}
            </Picker>
          </View>

          {/* Dashboard Title - moved above cards */}
          <View style={styles.headerContainer}>
            <Text
              style={styles.header}
              numberOfLines={2}
              adjustsFontSizeToFit
              allowFontScaling
            >
              Sales Forecasting Dashboard
            </Text>
          </View>

          {/* Filter Dropdown */}
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={region}
              onValueChange={(value) => setRegion(value)}
            >
              {regions.map((r) => (
                <Picker.Item key={r} label={r} value={r} />
              ))}
            </Picker>
          </View>

          {/* KPI Cards */}
          <View style={styles.cardContainer}>
            <Card style={styles.card}>
              <Card.Content>
                <Text>Total Revenue</Text>
                <Text style={styles.kpi}>{totalRevenue}</Text>
              </Card.Content>
            </Card>

            <Card style={styles.card}>
              <Card.Content>
                <Text>Forecast</Text>
                <Text style={styles.kpi}>{totalForecast}</Text>
              </Card.Content>
            </Card>
          </View>

          {/* Chart */}
          <Text style={styles.sectionTitle}>Revenue vs Forecast</Text>

          {/* Chart with legends and colors */}
          <LineChart
            data={{
              labels: filteredData.map((d) => d.month),
              datasets:
                region === "All"
                  ? [
                      {
                        data: data
                          .filter((d) => d.region === "UAE")
                          .map((d) => d.revenue),
                        color: (opacity = 1) =>
                          `rgba(46, 125, 255, ${opacity})`,
                        strokeWidth: 2,
                        withDots: true,
                        label: "UAE Revenue",
                      },
                      {
                        data: data
                          .filter((d) => d.region === "India")
                          .map((d) => d.revenue),
                        color: (opacity = 1) =>
                          `rgba(255, 99, 132, ${opacity})`,
                        strokeWidth: 2,
                        withDots: true,
                        label: "India Revenue",
                      },
                    ]
                  : [
                      {
                        data: filteredData.map((d) => d.revenue),
                        color: (opacity = 1) =>
                          `rgba(46, 125, 255, ${opacity})`,
                        strokeWidth: 2,
                        withDots: true,
                        label: `${region} Revenue`,
                      },
                      {
                        data: filteredData.map((d) => d.forecast),
                        color: (opacity = 1) =>
                          `rgba(255, 206, 86, ${opacity})`,
                        strokeWidth: 2,
                        withDots: true,
                        label: `${region} Forecast`,
                      },
                    ],
            }}
            width={screenWidth - 20}
            height={220}
            chartConfig={{
              backgroundColor: "#fff",
              backgroundGradientFrom: "#fff",
              backgroundGradientTo: "#fff",
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(46, 125, 255, ${opacity})`,
              labelColor: () => "#333",
              propsForDots: {
                r: "3",
                strokeWidth: "2",
                stroke: "#fff",
              },
              propsForBackgroundLines: {
                stroke: "#e3e3e3",
              },
            }}
            bezier
            style={styles.chart}
            withInnerLines
            withOuterLines
            withVerticalLines
            withHorizontalLines
            withShadow={false}
            segments={5}
          />

          {/* Legends */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              marginBottom: 10,
            }}
          >
            {region === "All" ? (
              <>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginHorizontal: 10,
                  }}
                >
                  <View
                    style={{
                      width: 14,
                      height: 4,
                      backgroundColor: "#2e7dff",
                      marginRight: 4,
                    }}
                  />
                  <Text>UAE Revenue</Text>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginHorizontal: 10,
                  }}
                >
                  <View
                    style={{
                      width: 14,
                      height: 4,
                      backgroundColor: "#ff6384",
                      marginRight: 4,
                    }}
                  />
                  <Text>India Revenue</Text>
                </View>
              </>
            ) : (
              <>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginHorizontal: 10,
                  }}
                >
                  <View
                    style={{
                      width: 14,
                      height: 4,
                      backgroundColor: "#2e7dff",
                      marginRight: 4,
                    }}
                  />
                  <Text>{region} Revenue</Text>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginHorizontal: 10,
                  }}
                >
                  <View
                    style={{
                      width: 14,
                      height: 4,
                      backgroundColor: "#ffce56",
                      marginRight: 4,
                    }}
                  />
                  <Text>{region} Forecast</Text>
                </View>
              </>
            )}
          </View>

          <Text style={styles.sectionTitle}>Details</Text>
        </>
      }
      renderItem={({ item }) => (
        <View style={styles.listItem}>
          <Text style={styles.month}>{item.month}</Text>
          <Text>Revenue: {item.revenue}</Text>
          <Text>Forecast: {item.forecast}</Text>
          <Text>
            Region:{" "}
            {region === "All"
              ? data
                  .filter((d) => d.month === item.month && d.year === item.year)
                  .map((d) => d.region)
                  .filter((v, i, arr) => arr.indexOf(v) === i)
                  .join(", ")
              : item.region}
          </Text>
        </View>
      )}
      contentContainerStyle={styles.container}
    />
  );
};

export default DashboardScreen;

const styles = StyleSheet.create({
  container: {
    padding: 10,
    backgroundColor: "#f5f5f5",
  },
  headerContainer: {
    paddingVertical: 16,
    paddingHorizontal: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  pickerContainer: {
    backgroundColor: "#fff",
    marginVertical: 10,
    borderRadius: 8,
  },
  cardContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
  },
  kpi: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 5,
  },
  sectionTitle: {
    marginTop: 20,
    fontSize: 16,
    fontWeight: "600",
  },
  chart: {
    marginVertical: 10,
    borderRadius: 10,
  },
  listItem: {
    backgroundColor: "#fff",
    padding: 10,
    marginVertical: 5,
    borderRadius: 8,
  },
  month: {
    fontWeight: "bold",
  },
});
