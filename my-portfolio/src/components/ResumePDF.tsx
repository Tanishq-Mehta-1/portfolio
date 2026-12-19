"use client";

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Link,
} from "@react-pdf/renderer";
import portfolioData from "@/data/portfolio.json";
import { getSkillsWithProjectTech } from "@/lib/projectSkills";

const styles = StyleSheet.create({
  page: {
    paddingTop: 26,
    paddingBottom: 26,
    paddingHorizontal: 32,
    fontFamily: "Times-Roman",
    fontSize: 9.5,
    lineHeight: 1.25,
    color: "#000000",
  },
  header: {
    alignItems: "center",
    marginBottom: 8,
  },
  name: {
    fontSize: 20,
    lineHeight: 1.2,
    fontFamily: "Times-Bold",
    marginBottom: 6,
  },
  contactRow: {
    flexDirection: "row",
    fontSize: 9.5,
    lineHeight: 1.2,
  },
  link: {
    color: "#000000",
    textDecoration: "underline",
  },
  section: {
    marginTop: 7,
  },
  sectionTitle: {
    fontSize: 10.5,
    fontFamily: "Times-Bold",
    textTransform: "uppercase",
    borderBottomWidth: 0.8,
    borderBottomColor: "#000000",
    paddingBottom: 1.5,
    marginBottom: 4,
    letterSpacing: 0.4,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  bold: {
    fontFamily: "Times-Bold",
  },
  italic: {
    fontFamily: "Times-Italic",
  },
  entryBlock: {
    marginBottom: 5,
  },
  bulletRow: {
    flexDirection: "row",
    paddingLeft: 8,
    marginTop: 1.5,
  },
  bulletDot: {
    width: 10,
    fontSize: 9,
  },
  bulletText: {
    flex: 1,
  },
  skillRow: {
    flexDirection: "row",
    marginBottom: 2,
    paddingLeft: 4,
  },
});

export type PortfolioData = Omit<typeof portfolioData, "experience" | "achievements"> & {
  experience?: Array<{
    company: string;
    role: string;
    location: string;
    period: string;
    highlights: string[];
  }>;
  achievements?: string[];
};

export const ResumePDF = ({ data = portfolioData }: { data?: PortfolioData }) => {
  const resumeProjects = data.projects.filter((p) => p.featuredInResume);
  const experience = data.experience || [];
  const achievements = data.achievements || [];
  const technicalSkills = getSkillsWithProjectTech(
    data.skills,
    data.projects,
    data.projectSkillExclusions
  );

  return (
    <Document title={`${data.profile.name} - Resume`}>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{data.profile.name}</Text>
          <View style={styles.contactRow}>
            <Link src={`mailto:${data.profile.email}`} style={styles.link}>
              {data.profile.email}
            </Link>
            <Text> | </Text>
            <Link src={`https://${data.profile.linkedin}`} style={styles.link}>
              linkedin
            </Link>
            <Text> | </Text>
            <Link src={`https://${data.profile.github}`} style={styles.link}>
              github
            </Link>
          </View>
        </View>

        {/* Education */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Education</Text>
          {data.education.map((edu, i) => (
            <View key={i} style={styles.entryBlock}>
              <View style={styles.rowBetween}>
                <Text style={styles.bold}>{edu.institution}</Text>
                <Text>{edu.location}</Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={styles.italic}>{edu.degree}</Text>
                <Text style={styles.italic}>{edu.period}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Experience (Auto-appears once populated) */}
        {experience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experience</Text>
            {experience.map((exp, i) => (
              <View key={i} style={styles.entryBlock}>
                <View style={styles.rowBetween}>
                  <Text style={styles.bold}>{exp.role}</Text>
                  <Text>{exp.period}</Text>
                </View>
                <View style={styles.rowBetween}>
                  <Text style={styles.italic}>{exp.company}</Text>
                  <Text style={styles.italic}>{exp.location}</Text>
                </View>
                {exp.highlights.map((bullet, idx) => (
                  <View key={idx} style={styles.bulletRow}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{bullet}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* Projects */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Projects</Text>
          {resumeProjects.map((proj, i) => (
            <View key={i} style={styles.entryBlock}>
              <View style={styles.rowBetween}>
                <Text>
                  <Text style={styles.bold}>{proj.title}</Text>
                  <Text> | </Text>
                  <Text style={styles.italic}>{proj.tech.join(", ")}</Text>
                  {proj.repoUrl ? (
                    <>
                      <Text> | </Text>
                      <Link src={proj.repoUrl} style={styles.link}>
                        GitHub
                      </Link>
                    </>
                  ) : null}
                  {proj.demoUrl ? (
                    <>
                      <Text> | </Text>
                      <Link src={proj.demoUrl} style={styles.link}>
                        Live Demo
                      </Link>
                    </>
                  ) : null}
                </Text>
                <Text>{proj.period}</Text>
              </View>
              {proj.highlights.map((bullet, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.bulletText}>{bullet}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>

        {/* Achievements (Auto-appears once populated) */}
        {achievements.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Achievements</Text>
            {achievements.map((item, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletText}>{item}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Technical Skills */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Technical Skills</Text>
          {Object.entries(technicalSkills).map(([category, items]) => (
            <View key={category} style={styles.skillRow}>
              <Text>
                <Text style={styles.bold}>{category}: </Text>
                <Text>{items.join(", ")}</Text>
              </Text>
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
};
