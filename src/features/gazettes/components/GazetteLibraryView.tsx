"use client";

import React from "react";
import { useLegalLibrary } from "../hooks/useLegalLibrary";
import { LibraryToolbar } from "./LibraryToolbar";
import { LawCardGrid } from "./LawCardGrid";
import { PracticeAreaExplorer } from "./PracticeAreaExplorer";
import { LibrarySplitViewer } from "./LibrarySplitViewer";
import {
  LawCardGridSkeleton,
  PracticeAreaTreeSkeleton,
} from "./LibrarySkeletons";

interface GazetteLibraryViewProps {
  resolvedTheme?: "dark" | "light";
}

export function GazetteLibraryView({
  resolvedTheme = "light",
}: GazetteLibraryViewProps) {
  const isLight = resolvedTheme === "light";
  const library = useLegalLibrary();

  return (
    <div className="flex flex-1 min-w-0 h-full overflow-hidden">
      {/* Left: Scrollable Library Workspace */}
      <div
        className={`flex-1 min-w-0 h-full overflow-y-auto ${
          library.isViewerOpen ? "hidden lg:block" : ""
        }`}
      >
        <div className="w-full max-w-[1060px] pt-3 sm:pt-2 pb-12 px-4 sm:px-8 lg:px-10">
          {/* Header */}
          <div className="mb-5 sm:mb-6">
            <h1
              className={`text-[22px] sm:text-[26px] font-semibold tracking-tight ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              Ethiopian Legal Library
            </h1>
            <p
              className={`text-[13.5px] sm:text-[14px] mt-1 ${
                isLight ? "text-[#64748b]" : "text-[#8b949e]"
              }`}
            >
              Browse official Ethiopian codes, proclamations, regulations,
              directives, and Federal Supreme Court Cassation decisions.
            </p>
          </div>

          {/* Tabs + Jurisdiction Selector + Search */}
          <LibraryToolbar
            activeTab={library.activeTab}
            onTabChange={library.setActiveTab}
            lawsCount={library.lawsCount}
            topicsCount={library.rootTopics.length}
            selectedJurisdiction={library.selectedJurisdiction}
            onJurisdictionChange={library.handleJurisdictionChange}
            federalCount={library.federalCount}
            regionCounts={library.regionCounts}
            searchTerm={library.searchTerm}
            onSearchChange={library.setSearchTerm}
            isLight={isLight}
          />

          {/* Main Content */}
          {library.loading ? (
            library.activeTab === "laws" ? (
              <LawCardGridSkeleton isLight={isLight} count={6} />
            ) : (
              <PracticeAreaTreeSkeleton isLight={isLight} count={6} />
            )
          ) : library.error ? (
            <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              {library.error}
            </div>
          ) : library.activeTab === "laws" ? (
            <LawCardGrid
              documents={library.filteredDocs}
              levelFilter={library.levelFilter}
              onLevelFilterChange={library.setLevelFilter}
              categoryCounts={library.categoryCounts}
              searchTerm={library.searchTerm}
              activeDocumentId={library.activeDocument?.id}
              onSelectDocument={library.openDocument}
              onAskEli={library.askEli}
              isCompact={library.isViewerOpen}
              isLight={isLight}
            />
          ) : (
            <PracticeAreaExplorer
              rootTopics={library.rootTopics}
              childrenByParent={library.childrenByParent}
              expandedRoots={library.expandedRoots}
              onToggleRoot={library.toggleRoot}
              selectedTopic={library.selectedTopic}
              onSelectTopic={library.selectTopic}
              onClearTopic={library.clearSelectedTopic}
              passages={library.topicPassages}
              topicSourceFilter={library.topicSourceFilter}
              onTopicSourceFilterChange={library.setTopicSourceFilter}
              loadingPassages={library.loadingTopicPassages}
              loadingMorePassages={library.loadingMoreTopicPassages}
              hasMorePassages={library.hasMoreTopicPassages}
              onLoadMorePassages={library.loadMoreTopicPassages}
              searchTerm={library.searchTerm}
              onOpenPassage={library.openPassage}
              onAskEli={library.askEli}
              isLight={isLight}
            />
          )}
        </div>
      </div>

      {/* Right: Chat-Style Split-Pane Official PDF & Legal Text Viewer */}
      <LibrarySplitViewer
        activeDocument={library.activeDocument}
        activePassage={library.activePassage}
        loadingPassage={library.loadingPassage}
        onClose={library.closeViewer}
        onAskEli={library.askEli}
        isLight={isLight}
      />
    </div>
  );
}
