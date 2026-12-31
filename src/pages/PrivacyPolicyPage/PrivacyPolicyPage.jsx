import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useLanguage } from "../../utils/LanguageContext";
import { createMarkup } from "../../utils/createMarkup";
import policies from "./policies";
import "./PrivacyPolicyPage.scss";

function PrivacyPolicyPage() {
  const language = useLanguage();
  const policy = policies[language];
  const [params, setParams] = useSearchParams();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Keep a switched policy shareable and refreshable in the chosen language.
  useEffect(() => {
    if ((params.get("lang") === "bg") === (language === "bg")) return;
    const next = new URLSearchParams(params);
    if (language === "bg") next.set("lang", "bg");
    else next.delete("lang");
    setParams(next, { replace: true });
  }, [language, params, setParams]);

  useEffect(() => {
    const title = document.querySelector("title");
    const description = document.querySelector('meta[name="description"]');
    const previousTitle = title.dataset.siteTitle || document.title;
    const previousDescription = description.dataset.siteDescription || description.content;
    const previousLanguage = document.documentElement.lang;

    document.title = policy.pageTitle;
    description.content = policy.description;
    document.documentElement.lang = language;
    return () => {
      document.title = previousTitle;
      description.content = previousDescription;
      document.documentElement.lang = previousLanguage;
    };
  }, [language, policy]);

  return (
    <main className="privacy-policy" lang={language} dangerouslySetInnerHTML={createMarkup(policy.html)} />
  );
}

export default PrivacyPolicyPage;
