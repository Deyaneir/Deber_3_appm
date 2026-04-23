import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";
import {
    CVData,
    Education,
    Experience,
    PersonalInfo,
    Skill,
} from "../types/cv.types";

const STORAGE_KEY = "@cv-app:data";

const initialCVData: CVData = {
	personalInfo: {
		fullName: "",
		email: "",
		phone: "",
		location: "",
		summary: "",
	},
	experiences: [],
	education: [],
	skills: [],
};

interface CVContextType {
	cvData: CVData;
	updatePersonalInfo: (info: PersonalInfo) => void;
	addExperience: (exp: Experience) => void;
	updateExperience: (id: string, exp: Experience) => void;
	deleteExperience: (id: string) => void;
	addEducation: (edu: Education) => void;
	updateEducation: (id: string, edu: Education) => void;
	deleteEducation: (id: string) => void;
	addSkill: (skill: Skill) => void;
	deleteSkill: (id: string) => void;
}

const CVContext = createContext<CVContextType | undefined>(undefined);

export const CVProvider = ({ children }: { children: ReactNode }) => {
	const [cvData, setCVData] = useState<CVData>(initialCVData);
	const [isHydrated, setIsHydrated] = useState(false);

	useEffect(() => {
		const loadStoredCVData = async () => {
			try {
				const stored = await AsyncStorage.getItem(STORAGE_KEY);
				if (stored) {
					const parsed = JSON.parse(stored) as CVData;
					setCVData(parsed);
				}
			} catch {
				// Keep defaults if storage fails.
			} finally {
				setIsHydrated(true);
			}
		};

		loadStoredCVData();
	}, []);

	useEffect(() => {
		if (!isHydrated) {
			return;
		}

		const persistCVData = async () => {
			try {
				await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cvData));
			} catch {
				// Ignore persistence errors to avoid blocking app usage.
			}
		};

		persistCVData();
	}, [cvData, isHydrated]);

	const updatePersonalInfo = (info: PersonalInfo) => {
		setCVData((prev) => ({ ...prev, personalInfo: info }));
	};

	const addExperience = (exp: Experience) => {
		setCVData((prev) => ({
			...prev,
			experiences: [...prev.experiences, exp],
		}));
	};

	const updateExperience = (id: string, exp: Experience) => {
		setCVData((prev) => ({
			...prev,
			experiences: prev.experiences.map((e) => (e.id === id ? exp : e)),
		}));
	};

	const deleteExperience = (id: string) => {
		setCVData((prev) => ({
			...prev,
			experiences: prev.experiences.filter((e) => e.id !== id),
		}));
	};

	const addEducation = (edu: Education) => {
		setCVData((prev) => ({
			...prev,
			education: [...prev.education, edu],
		}));
	};

	const updateEducation = (id: string, edu: Education) => {
		setCVData((prev) => ({
			...prev,
			education: prev.education.map((e) => (e.id === id ? edu : e)),
		}));
	};

	const deleteEducation = (id: string) => {
		setCVData((prev) => ({
			...prev,
			education: prev.education.filter((e) => e.id !== id),
		}));
	};

	const addSkill = (skill: Skill) => {
		setCVData((prev) => ({
			...prev,
			skills: [...prev.skills, skill],
		}));
	};

	const deleteSkill = (id: string) => {
		setCVData((prev) => ({
			...prev,
			skills: prev.skills.filter((skill) => skill.id !== id),
		}));
	};

	return (
		<CVContext.Provider
			value={{
				cvData,
				updatePersonalInfo,
				addExperience,
				updateExperience,
				deleteExperience,
				addEducation,
				updateEducation,
				deleteEducation,
				addSkill,
				deleteSkill,
			}}
		>
			{children}
		</CVContext.Provider>
	);
};

export const useCVContext = () => {
	const context = useContext(CVContext);
	if (!context) {
		throw new Error("useCVContext debe usarse dentro de CVProvider");
	}
	return context;
};