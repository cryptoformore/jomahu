import React from 'react';
import { JobResult, KeywordAnalytics, KeywordAggregation } from '../types/job.types';
import { KeywordAggregator } from '../utils/keyword.aggregator';

interface JobListProps {
  jobs: JobResult[];
  showKeywords?: boolean;
  onKeywordClick?: (keyword: string) => void;
  onJobClick?: (job: JobResult) => void;
}

interface KeywordCloudProps {
  analytics: KeywordAnalytics;
  onKeywordClick?: (keyword: string) => void;
  maxKeywords?: number;
}

interface KeywordStatsProps {
  analytics: KeywordAnalytics;
}

export const JobCard: React.FC<{ job: JobResult }> = ({ job }) => {
  return (
    <div className="job-card border rounded-lg p-4 mb-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-semibold text-blue-600">{job.title}</h3>
        <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
          {job.source}
        </span>
      </div>
      
      <div className="mb-3">
        <span className="font-medium text-gray-700">{job.company}</span>
        <span className="text-gray-500 mx-2">•</span>
        <span className="text-gray-600">{job.location.display || 'Location not specified'}</span>
      </div>
      
      {job.salary && (
        <div className="mb-3">
          <span className="text-green-600 font-medium">
            ${job.salary.min?.toLocaleString()} - ${job.salary.max?.toLocaleString()}
          </span>
          {job.salary.period && (
            <span className="text-gray-500 text-sm">/{job.salary.period}</span>
          )}
          {job.salary.isPredicted && (
            <span className="text-yellow-600 text-xs ml-1 bg-yellow-100 px-1 rounded">
              Estimated
            </span>
          )}
        </div>
      )}
      
      {job.keywords && job.keywords.length > 0 && (
        <div className="mb-3">
          <div className="flex flex-wrap gap-1">
            {job.keywords.slice(0, 8).map((keyword, index) => (
              <span 
                key={index}
                className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full"
              >
                {keyword}
              </span>
            ))}
            {job.keywords.length > 8 && (
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                +{job.keywords.length - 8} more
              </span>
            )}
          </div>
        </div>
      )}
      
      <div className="flex justify-between items-center text-sm text-gray-500">
        <span>
          {job.postedDate?.toLocaleDateString() || 'Date not specified'}
        </span>
        {job.remote && (
          <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
            Remote
          </span>
        )}
      </div>
    </div>
  );
};

export const JobList: React.FC<JobListProps> = ({ 
  jobs, 
  showKeywords = true, 
  onKeywordClick,
  onJobClick 
}) => {
  return (
    <div className="job-list">
      {jobs.map((job, index) => (
        <div key={job.id}>
          <JobCard 
            job={job} 
          />
          {onJobClick && (
            <button 
              className="w-full mt-2 bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition-colors"
              onClick={() => onJobClick(job)}
            >
              View Details
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export const KeywordTag: React.FC<{ 
  keyword: KeywordAggregation;
  onClick?: (keyword: string) => void;
  size?: 'small' | 'medium' | 'large';
}> = ({ keyword, onClick, size = 'medium' }) => {
  const sizeClasses = {
    small: 'text-xs px-2 py-1',
    medium: 'text-sm px-3 py-1',
    large: 'text-base px-4 py-2'
  };
  
  const getColorByFrequency = (frequency: number) => {
    if (frequency >= 10) return 'bg-red-100 text-red-700';
    if (frequency >= 5) return 'bg-orange-100 text-orange-700';
    if (frequency >= 2) return 'bg-blue-100 text-blue-700';
    return 'bg-gray-100 text-gray-700';
  };
  
  return (
    <span 
      className={`
        inline-block rounded-full cursor-pointer transition-colors hover:opacity-80
        ${sizeClasses[size]} 
        ${getColorByFrequency(keyword.frequency)}
      `}
      onClick={() => onClick?.(keyword.keyword)}
      title={`${keyword.count} jobs (${keyword.frequency.toFixed(1)}%)`}
    >
      {keyword.keyword}
      {keyword.count > 1 && (
        <span className="ml-1 font-bold">({keyword.count})</span>
      )}
    </span>
  );
};

export const KeywordCloud: React.FC<KeywordCloudProps> = ({ 
  analytics, 
  onKeywordClick, 
  maxKeywords = 50 
}) => {
  const topKeywords = analytics.topKeywords.slice(0, maxKeywords);
  
  return (
    <div className="keyword-cloud p-4 bg-gray-50 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Popular Keywords</h3>
      <div className="flex flex-wrap gap-2">
        {topKeywords.map((keyword, index) => (
          <KeywordTag
            key={index}
            keyword={keyword}
            onClick={onKeywordClick}
            size={keyword.frequency >= 5 ? 'large' : keyword.frequency >= 2 ? 'medium' : 'small'}
          />
        ))}
      </div>
      <div className="mt-4 text-sm text-gray-600">
        Showing {topKeywords.length} of {analytics.totalKeywords} unique keywords
      </div>
    </div>
  );
};

export const KeywordStats: React.FC<KeywordStatsProps> = ({ analytics }) => {
  const distribution = KeywordAggregator.getKeywordDistribution(analytics.topKeywords.slice(0, 10));
  
  return (
    <div className="keyword-stats p-4 bg-white rounded-lg border">
      <h3 className="text-lg font-semibold mb-4">Keyword Analytics</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{analytics.totalKeywords}</div>
          <div className="text-sm text-gray-600">Total Keywords</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{analytics.totalJobs}</div>
          <div className="text-sm text-gray-600">Total Jobs</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600">{analytics.trendingKeywords.length}</div>
          <div className="text-sm text-gray-600">Trending</div>
        </div>
      </div>
      
      <div className="mb-6">
        <h4 className="font-medium mb-3">Top Keywords Distribution</h4>
        <div className="space-y-2">
          {distribution.slice(0, 5).map((item, index) => (
            <div key={index} className="flex items-center">
              <div className="w-24 text-sm">{item.keyword}</div>
              <div className="flex-1 bg-gray-200 rounded-full h-6 relative overflow-hidden">
                <div 
                  className="absolute top-0 left-0 h-full bg-blue-500 transition-all duration-500"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
              <div className="ml-2 text-sm text-gray-600 w-12 text-right">
                {item.percentage.toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div>
        <h4 className="font-medium mb-3">By Category</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.entries(analytics.keywordsByCategory).map(([category, keywords]) => (
            <div key={category} className="bg-gray-50 p-3 rounded">
              <h5 className="font-medium text-sm mb-2 capitalize">{category}</h5>
              <div className="space-y-1">
                {keywords.slice(0, 3).map((keyword, index) => (
                  <div key={index} className="text-xs text-gray-600">
                    {keyword.keyword} ({keyword.count})
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const KeywordFilter: React.FC<{
  analytics: KeywordAnalytics;
  selectedKeywords: string[];
  onKeywordSelect: (keywords: string[]) => void;
}> = ({ analytics, selectedKeywords, onKeywordSelect }) => {
  const handleKeywordToggle = (keyword: string) => {
    const newSelection = selectedKeywords.includes(keyword)
      ? selectedKeywords.filter(k => k !== keyword)
      : [...selectedKeywords, keyword];
    onKeywordSelect(newSelection);
  };
  
  return (
    <div className="keyword-filter p-4 bg-white rounded-lg border">
      <h3 className="text-lg font-semibold mb-4">Filter by Keywords</h3>
      
      <div className="mb-4">
        <div className="text-sm text-gray-600 mb-2">
          Selected: {selectedKeywords.length} keywords
        </div>
        {selectedKeywords.length > 0 && (
          <button 
            className="text-sm bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
            onClick={() => onKeywordSelect([])}
          >
            Clear All
          </button>
        )}
      </div>
      
      <div className="space-y-2 max-h-60 overflow-y-auto">
        {analytics.topKeywords.map((keyword, index) => (
          <label key={index} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
            <input
              type="checkbox"
              checked={selectedKeywords.includes(keyword.keyword)}
              onChange={() => handleKeywordToggle(keyword.keyword)}
              className="rounded"
            />
            <span className="text-sm">{keyword.keyword}</span>
            <span className="text-xs text-gray-500">({keyword.count})</span>
          </label>
        ))}
      </div>
    </div>
  );
};